import type { StoreCountRange } from '../../../../shared/constants/company';
import type { CourseEntity } from '../../courses/domain/course.entity';
import type {
  AdvisorRecommendation,
  AiKnowledgeDocRecord,
  KnowledgeChunk,
} from '../domain/advisor.entity';

export interface VectorRecord {
  id: string;
  values: number[];
  metadata: {
    docId: string;
    title: string;
    sourceType: 'book' | 'case_study' | 'youtube';
    sourceUrl?: string;
    text: string;
  };
}

export interface VectorIndexPort {
  upsertVectors(vectors: VectorRecord[]): Promise<void>;
  querySimilar(embedding: number[], topK?: number, queryText?: string): Promise<KnowledgeChunk[]>;
}

export interface LlmProviderPort {
  embedText(text: string): Promise<number[]>;
  generateStructuredReply(input: {
    question: string;
    storeCountRange?: StoreCountRange;
    contexts: KnowledgeChunk[];
    courses: CourseEntity[];
  }): Promise<AdvisorRecommendation>;
  draftSeoPostFromTranscript(input: {
    videoTitle: string;
    youtubeUrl?: string;
    transcript: string;
  }): Promise<{
    title: string;
    excerpt: string;
    contentHtml: string;
    seoTitle: string;
    seoDescription: string;
  }>;
}

export interface KnowledgeDocRepository {
  saveDoc(doc: AiKnowledgeDocRecord): Promise<AiKnowledgeDocRecord>;
  listDocs(): Promise<AiKnowledgeDocRecord[]>;
}
