import { eq } from 'drizzle-orm';
import { createDb } from '../../../shared/db/client';
import { aiKnowledgeDocs } from '../../../shared/db/schema';
import type { KnowledgeDocRepository, VectorIndexPort, VectorRecord } from '../application/ports';
import type { AiKnowledgeDocRecord, KnowledgeChunk } from '../domain/advisor.entity';

const SEEDED_RETAIL_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'seed-cx-11-steps',
    docId: 'doc-book-cx',
    title: 'Sách Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng',
    sourceType: 'book',
    text: '11 bước xây dựng hành trình trải nghiệm khách hàng toàn diện tại điểm bán giúp chuẩn hóa tiêu chuẩn cứng và tiêu chuẩn mềm, giảm phụ thuộc vào cảm tính và tăng tỷ lệ quay lại (CLV).',
  },
  {
    id: 'seed-operations-sop',
    docId: 'doc-yt-sop',
    title: 'Vận hành chuỗi từ 2 lên 5–19+ cửa hàng không đứt gãy',
    sourceType: 'youtube',
    text: 'Khi mở rộng từ 2 lên 5–19 cửa hàng, 5 nỗi đau phổ biến nhất là thiếu chân dung khách hàng, sai sơ đồ tổ chức, lương thưởng mất cân bằng (chưa áp dụng 3P), xếp công ca thiếu khoa học và tồn kho đọng vốn.',
  },
  {
    id: 'seed-merchandising-inventory',
    docId: 'doc-case-merch',
    title: 'Quản trị hàng hóa, định giá và kiểm soát tồn kho chuỗi bán lẻ',
    sourceType: 'case_study',
    text: 'Dự báo nhu cầu dựa trên dữ liệu bán hàng từng điểm bán, quy hoạch phân bổ hàng hóa (Merchandising), xây dựng kế hoạch khuyến mãi năm và kiểm soát vòng quay tồn kho giúp giải phóng dòng tiền.',
  },
  {
    id: 'seed-mat-bang',
    docId: 'doc-yt-mat-bang',
    title: 'Tất tần tật về thẩm định và đàm phán mặt bằng chuỗi',
    sourceType: 'youtube',
    text: 'Thẩm định mặt bằng cần dựa trên lưu lượng khách hàng mục tiêu, điểm hòa vốn doanh thu theo ngày và các điều khoản bảo vệ người thuê trong hợp đồng bất động sản.',
  },
];

const memoryDocs: AiKnowledgeDocRecord[] = [
  {
    id: 'doc-book-cx',
    sourceType: 'book',
    sourceUrl: 'https://nangtambanle.com/sach',
    title: 'Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng (258 trang)',
    chunkCount: 18,
    indexedAt: '2026-11-01T08:00:00Z',
  },
  {
    id: 'doc-case-nha-khoa-kim',
    sourceType: 'case_study',
    sourceUrl: 'https://nangtambanle.com/kien-thuc/cach-mang-nang-suat-o-nha-khoa-kim',
    title: 'Case Study Cách mạng năng suất tại hệ thống Nha Khoa Kim',
    chunkCount: 6,
    indexedAt: '2026-11-10T08:00:00Z',
  },
];

const memoryVectors: Array<{
  id: string;
  values: number[];
  chunk: KnowledgeChunk;
}> = [];

function scoreTextOverlap(query: string, text: string): number {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const hay = text.toLowerCase();
  let hits = 0;
  for (const w of words) {
    if (hay.includes(w)) hits += 1;
  }
  return hits;
}

export class CloudflareVectorizeAdapter implements VectorIndexPort {
  constructor(private readonly index?: VectorizeIndex) {}

  async upsertVectors(vectors: VectorRecord[]): Promise<void> {
    if (this.index) {
      await this.index.upsert(vectors);
      return;
    }

    for (const v of vectors) {
      memoryVectors.push({
        id: v.id,
        values: v.values,
        chunk: {
          id: v.id,
          docId: v.metadata.docId,
          title: v.metadata.title,
          sourceType: v.metadata.sourceType,
          sourceUrl: v.metadata.sourceUrl,
          text: v.metadata.text,
        },
      });
    }
  }

  async querySimilar(
    embedding: number[],
    topK = 5,
    queryText = ''
  ): Promise<KnowledgeChunk[]> {
    if (this.index && embedding.length > 0) {
      const result = await this.index.query(embedding, {
        topK,
        returnMetadata: 'all',
      });
      return result.matches.map((match) => ({
        id: match.id,
        docId: String(match.metadata?.docId ?? ''),
        title: String(match.metadata?.title ?? 'Tri thức Nâng Tầm Bán Lẻ'),
        sourceType: (match.metadata?.sourceType as 'book' | 'case_study' | 'youtube') ?? 'case_study',
        sourceUrl: typeof match.metadata?.sourceUrl === 'string' ? match.metadata.sourceUrl : undefined,
        text: String(match.metadata?.text ?? ''),
        score: match.score,
      }));
    }

    const pool = [...SEEDED_RETAIL_CHUNKS, ...memoryVectors.map((v) => v.chunk)];
    return pool
      .map((chunk) => ({
        ...chunk,
        score: scoreTextOverlap(queryText, `${chunk.title} ${chunk.text}`),
      }))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, topK);
  }
}

export class D1KnowledgeDocRepository implements KnowledgeDocRepository {
  constructor(private readonly d1?: D1Database) {}

  async saveDoc(doc: AiKnowledgeDocRecord): Promise<AiKnowledgeDocRecord> {
    if (this.d1) {
      const db = createDb(this.d1);
      await db.insert(aiKnowledgeDocs).values({
        id: doc.id,
        sourceType: doc.sourceType,
        sourceUrl: doc.sourceUrl,
        title: doc.title,
        chunkCount: doc.chunkCount,
        indexedAt: doc.indexedAt,
      });
      return doc;
    }

    memoryDocs.unshift(doc);
    return doc;
  }

  async listDocs(): Promise<AiKnowledgeDocRecord[]> {
    if (this.d1) {
      const db = createDb(this.d1);
      const rows = await db.select().from(aiKnowledgeDocs).where(eq(aiKnowledgeDocs.id, aiKnowledgeDocs.id));
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: r.id,
          sourceType: r.sourceType,
          sourceUrl: r.sourceUrl ?? null,
          title: r.title,
          chunkCount: r.chunkCount,
          indexedAt: r.indexedAt,
        }));
      }
    }
    return [...memoryDocs];
  }
}
