import { GoogleGenAI, Type } from '@google/genai';
import type { StoreCountRange } from '../../../../shared/constants/company';
import { AppError } from '../../../shared/errors/app-error';
import type { CourseEntity } from '../../courses/domain/course.entity';
import type { LlmProviderPort } from '../application/ports';
import type { AdvisorRecommendation, KnowledgeChunk } from '../domain/advisor.entity';

export class GeminiLlmAdapter implements LlmProviderPort {
  private readonly apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GEMINI_API_KEY;
  }

  private createClient(): GoogleGenAI {
    if (!this.apiKey || this.apiKey === 'MY_GEMINI_API_KEY') {
      throw new AppError(
        'Trợ lý AI chưa sẵn sàng do chưa cấu hình GEMINI_API_KEY trong Settings > Secrets.',
        503,
        'GEMINI_NOT_CONFIGURED'
      );
    }

    return new GoogleGenAI({
      apiKey: this.apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  async embedText(text: string): Promise<number[]> {
    if (!this.apiKey || this.apiKey === 'MY_GEMINI_API_KEY') {
      // Allow local deterministic vector query fallback before calling generateContent
      return [];
    }

    try {
      const ai = this.createClient();
      const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: text,
      });
      return response.embeddings?.[0]?.values ?? [];
    } catch {
      return [];
    }
  }

  async generateStructuredReply(input: {
    question: string;
    storeCountRange?: StoreCountRange;
    contexts: KnowledgeChunk[];
    courses: CourseEntity[];
  }): Promise<AdvisorRecommendation> {
    const ai = this.createClient();

    const courseCatalogText = input.courses
      .map(
        (c) =>
          `- slug: "${c.slug}" | title: "${c.title}" | target: "${c.targetStoreRange}" | price: ${c.priceVnd.toLocaleString('vi-VN')}đ | summary: ${c.subtitle}`
      )
      .join('\n');

    const contextText = input.contexts
      .map((ctx, i) => `[Nguồn ${i + 1} - ${ctx.title} (${ctx.sourceType})]: ${ctx.text}`)
      .join('\n\n');

    const systemInstruction = `Bạn là Trợ lý Cố vấn Vận hành Bán lẻ của học viện Nâng Tầm Bán Lẻ, dựa trên tri thức thực chiến hơn 21 năm điều hành chuỗi của chuyên gia Nguyễn Duy Linh.
Quy tắc bắt buộc:
- Trả lời 100% bằng tiếng Việt tự nhiên, súc tích, đi thẳng vào giải pháp thực chiến tại cửa hàng (CX, Quản trị hàng hóa/tồn kho, Sơ đồ tổ chức, Công ca, Lương 3P, Mặt bằng).
- Tuyệt đối KHÔNG bịa đặt giá khóa học hoặc thông tin ngoài danh sách khóa học được cung cấp.
- Chọn đúng 1 recommendedCourseSlug từ danh sách khóa học phù hợp nhất với quy mô (${input.storeCountRange ?? 'chưa rõ'}) và bài toán của người hỏi.`;

    const prompt = `Quy mô chuỗi người hỏi: ${input.storeCountRange ?? 'Chưa xác định'}
Câu hỏi: ${input.question}

Tri thức trích xuất từ tài liệu Nâng Tầm Bán Lẻ:
${contextText}

Danh sách khóa học chính thức:
${courseCatalogText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Câu trả lời tư vấn súc tích, thực chiến bằng tiếng Việt.',
            },
            recommendedCourseSlug: {
              type: Type.STRING,
              description: 'Slug chính xác của khóa học phù hợp nhất trong danh sách.',
            },
          },
          required: ['answer', 'recommendedCourseSlug'],
        },
      },
    });

    const rawJson = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawJson) as {
      answer?: string;
      recommendedCourseSlug?: string;
    };

    const matchedCourse =
      input.courses.find((c) => c.slug === parsed.recommendedCourseSlug) ??
      input.courses.find((c) => c.isFeatured) ??
      input.courses[0];

    return {
      answer:
        parsed.answer ??
        'Vui lòng chia sẻ thêm về số lượng cửa hàng và bài toán ưu tiên để được tư vấn lộ trình phù hợp.',
      citations: input.contexts.slice(0, 3).map((ctx) => ({
        title: ctx.title,
        sourceType: ctx.sourceType,
        excerpt: ctx.text.slice(0, 160),
      })),
      recommendedCourseSlug: matchedCourse.slug,
      recommendedCourseTitle: matchedCourse.title,
    };
  }

  async draftSeoPostFromTranscript(input: {
    videoTitle: string;
    youtubeUrl?: string;
    transcript: string;
  }) {
    const ai = this.createClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Hãy chuyển hóa transcript video YouTube dưới đây thành một bài viết Case Study / Chuyên môn bán lẻ chuẩn SEO E-E-A-T cho tác giả Nguyễn Duy Linh.
Tiêu đề video: ${input.videoTitle}
Link tham khảo: ${input.youtubeUrl ?? 'Kênh YouTube @NangTamBanLe'}
Transcript:
${input.transcript}`,
      config: {
        systemInstruction:
          'Viết bài chuyên sâu tiếng Việt chuẩn SEO E-E-A-T cho chủ chuỗi bán lẻ SME Việt Nam. Nội dung contentHtml dùng thẻ <p>, <h2>, <ul><li> sạch, không dùng placeholder.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            contentHtml: { type: Type.STRING },
            seoTitle: { type: Type.STRING },
            seoDescription: { type: Type.STRING },
          },
          required: ['title', 'excerpt', 'contentHtml', 'seoTitle', 'seoDescription'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      title?: string;
      excerpt?: string;
      contentHtml?: string;
      seoTitle?: string;
      seoDescription?: string;
    };

    return {
      title: parsed.title ?? input.videoTitle,
      excerpt: parsed.excerpt ?? '',
      contentHtml: parsed.contentHtml ?? `<p>${input.transcript}</p>`,
      seoTitle: parsed.seoTitle ?? input.videoTitle,
      seoDescription: parsed.seoDescription ?? parsed.excerpt ?? input.videoTitle,
    };
  }
}
