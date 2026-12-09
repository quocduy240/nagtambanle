import { describe, expect, it, vi } from 'vitest';
import { INITIAL_COURSES } from '../../src/shared/constants/company';
import { FunnelTracker } from '../../src/server/shared/analytics/funnel-tracker';
import { AskRetailAdvisorUseCase } from '../../src/server/modules/ai-advisor/application/use-cases';
import { chunkMarkdownText } from '../../src/server/modules/ai-advisor/domain/advisor.entity';
import type { LlmProviderPort, VectorIndexPort } from '../../src/server/modules/ai-advisor/application/ports';

describe('AI Retail Advisor Domain & RAG Flow', () => {
  it('chia văn bản dài thành các chunk có overlap giữ ngữ cảnh', () => {
    const words = Array.from({ length: 1200 }, (_, i) => `word${i}`).join(' ');
    const chunks = chunkMarkdownText(words, 500, 50);

    expect(chunks.length).toBe(3);
    expect(chunks[0].split(/\s+/).length).toBe(500);
    // Overlap check: word450 appears at the end of chunk 0 and start of chunk 1
    expect(chunks[1].startsWith('word450')).toBe(true);
  });

  it('truy vấn Vectorize RAG và gợi ý đúng khóa học theo quy mô chuỗi cửa hàng', async () => {
    const vectorIndex: VectorIndexPort = {
      upsertVectors: vi.fn(async () => {}),
      querySimilar: vi.fn(async () => [
        {
          id: 'ctx-1',
          docId: 'doc-1',
          title: 'Sách Trải Nghiệm Khách Hàng',
          sourceType: 'book' as const,
          text: 'Chuỗi từ 3–19 cửa hàng cần đồng bộ cả 3 trụ cột CX, hàng hóa và công ca lương 3P.',
        },
      ]),
    };

    const llm: LlmProviderPort = {
      embedText: vi.fn(async () => [0.1, 0.2, 0.3]),
      generateStructuredReply: vi.fn(async ({ courses }: { courses: Array<{ slug: string; title: string }> }) => {
        const combo = courses.find((c) => c.slug === 'combo-vip-10-tuan') ?? courses[0];
        return {
          answer: 'Với quy mô 6–19 cửa hàng, anh/chị nên triển khai đồng bộ trong 10 tuần.',
          citations: [
            {
              title: 'Sách Trải Nghiệm Khách Hàng',
              sourceType: 'book' as const,
              excerpt: 'Đồng bộ cả 3 trụ cột CX, hàng hóa và công ca lương 3P.',
            },
          ],
          recommendedCourseSlug: combo.slug,
          recommendedCourseTitle: combo.title,
        };
      }),
      draftSeoPostFromTranscript: vi.fn(),
    };

    const courseRepo = {
      findAll: async () => INITIAL_COURSES.map((c) => ({ ...c })),
      findBySlug: async () => null,
      findById: async () => null,
      findDetailBySlug: async () => null,
      updateCourse: async () => null,
    };

    const useCase = new AskRetailAdvisorUseCase(
      vectorIndex,
      llm,
      courseRepo,
      { checkLimit: async () => true },
      { verify: async () => true },
      new FunnelTracker()
    );

    const res = await useCase.execute({
      question: 'Chuỗi 8 cửa hàng bị rối công ca và thất thoát tồn kho nên học khóa nào?',
      storeCountRange: '6-19',
      clientIp: '127.0.0.1',
    });

    expect(vectorIndex.querySimilar).toHaveBeenCalledTimes(1);
    expect(res.recommendedCourseSlug).toBe('combo-vip-10-tuan');
    expect(res.citations[0]?.title).toBe('Sách Trải Nghiệm Khách Hàng');
  });
});
