import type { StoreCountRange } from '../../../../shared/constants/company';

export interface KnowledgeChunk {
  id: string;
  docId: string;
  title: string;
  sourceType: 'book' | 'case_study' | 'youtube';
  sourceUrl?: string;
  text: string;
  score?: number;
}

export interface AdvisorQuery {
  question: string;
  storeCountRange?: StoreCountRange;
}

export interface AdvisorRecommendation {
  answer: string;
  citations: Array<{
    title: string;
    sourceType: 'book' | 'case_study' | 'youtube';
    excerpt: string;
  }>;
  recommendedCourseSlug: string;
  recommendedCourseTitle: string;
}

export interface AiKnowledgeDocRecord {
  id: string;
  sourceType: 'book' | 'case_study' | 'youtube';
  sourceUrl: string | null;
  title: string;
  chunkCount: number;
  indexedAt: string;
}

export function chunkMarkdownText(
  text: string,
  maxTokens = 500,
  overlap = 50
): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const words = cleaned.split(/\s+/);
  if (words.length <= maxTokens) {
    return [words.join(' ')];
  }

  const safeOverlap = Math.min(overlap, Math.max(0, maxTokens - 1));
  const step = Math.max(1, maxTokens - safeOverlap);
  const chunks: string[] = [];

  for (let start = 0; start < words.length; start += step) {
    const slice = words.slice(start, start + maxTokens);
    if (slice.length > 0) {
      chunks.push(slice.join(' '));
    }
    if (start + maxTokens >= words.length) {
      break;
    }
  }

  return chunks;
}
