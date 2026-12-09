import type { StoreCountRange } from '../../../../shared/constants/company';
import type { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { RateLimitError, ValidationError } from '../../../shared/errors/app-error';
import type { RateLimiter, TurnstileVerifier } from '../../auth/application/ports';
import type { CourseRepository } from '../../courses/application/course.repository';
import { chunkMarkdownText, type AdvisorRecommendation, type AiKnowledgeDocRecord } from '../domain/advisor.entity';
import type { KnowledgeDocRepository, LlmProviderPort, VectorIndexPort, VectorRecord } from './ports';

export class IndexKnowledgeDocumentUseCase {
  constructor(
    private readonly vectorIndex: VectorIndexPort,
    private readonly llm: LlmProviderPort,
    private readonly docRepo: KnowledgeDocRepository
  ) {}

  async execute(input: {
    sourceType: 'book' | 'case_study' | 'youtube';
    sourceUrl?: string;
    title: string;
    content: string;
  }): Promise<AiKnowledgeDocRecord> {
    const chunks = chunkMarkdownText(input.content, 500, 50);
    const docId = crypto.randomUUID();
    const vectors: VectorRecord[] = [];

    for (let idx = 0; idx < chunks.length; idx += 1) {
      const text = chunks[idx];
      const values = await this.llm.embedText(text);
      vectors.push({
        id: `${docId}-chunk-${idx}`,
        values,
        metadata: {
          docId,
          title: input.title,
          sourceType: input.sourceType,
          sourceUrl: input.sourceUrl,
          text,
        },
      });
    }

    await this.vectorIndex.upsertVectors(vectors);

    return this.docRepo.saveDoc({
      id: docId,
      sourceType: input.sourceType,
      sourceUrl: input.sourceUrl ?? null,
      title: input.title,
      chunkCount: chunks.length,
      indexedAt: new Date().toISOString(),
    });
  }
}

export class AskRetailAdvisorUseCase {
  constructor(
    private readonly vectorIndex: VectorIndexPort,
    private readonly llm: LlmProviderPort,
    private readonly courseRepo: CourseRepository,
    private readonly rateLimiter: RateLimiter,
    private readonly turnstile: TurnstileVerifier,
    private readonly funnelTracker: FunnelTracker
  ) {}

  async execute(input: {
    question: string;
    storeCountRange?: StoreCountRange;
    turnstileToken?: string;
    clientIp?: string;
  }): Promise<AdvisorRecommendation> {
    const isHuman = await this.turnstile.verify(input.turnstileToken, input.clientIp);
    if (!isHuman) {
      throw new ValidationError('Xác thực bảo mật Turnstile không thành công');
    }

    const allowed = await this.rateLimiter.checkLimit(`ai:${input.clientIp ?? 'local'}`, 20, 300);
    if (!allowed) {
      throw new RateLimitError('Bạn đã gửi quá nhiều câu hỏi liên tiếp. Vui lòng thử lại sau ít phút.');
    }

    const queryEmbedding = await this.llm.embedText(input.question);
    const contexts = await this.vectorIndex.querySimilar(queryEmbedding, 5, input.question);
    const courses = await this.courseRepo.findAll();

    const recommendation = await this.llm.generateStructuredReply({
      question: input.question,
      storeCountRange: input.storeCountRange,
      contexts,
      courses,
    });

    this.funnelTracker.track(
      'ai_ask',
      input.storeCountRange ?? 'unknown',
      0,
      recommendation.recommendedCourseSlug
    );

    return recommendation;
  }
}

export class DraftSeoPostFromTranscriptUseCase {
  constructor(private readonly llm: LlmProviderPort) {}

  async execute(input: { videoTitle: string; youtubeUrl?: string; transcript: string }) {
    return this.llm.draftSeoPostFromTranscript(input);
  }
}
