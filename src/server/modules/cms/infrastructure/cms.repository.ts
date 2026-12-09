import { FOUNDER_PROFILE } from '../../../../shared/constants/company';
import type { UpsertPostDto } from '../../../../shared/contracts/index';
import type { CmsCache, CmsRepository, MediaStorage, RedirectRule } from '../application/ports';
import type { AuthorEntity, LeadMagnetEntity, PostEntity } from '../domain/post.entity';

const SEED_AUTHOR: AuthorEntity = {
  id: 'author-nguyen-duy-linh',
  slug: FOUNDER_PROFILE.slug,
  displayName: FOUNDER_PROFILE.name,
  headline: FOUNDER_PROFILE.headline,
  bio: 'Chuyên gia sáng lập Nâng Tầm Bán Lẻ với hơn 21 năm trực tiếp điều hành tại Thế Giới Di Động, Điện Máy Xanh, The Coffee House, Pizza 4P\'s, Tiki.vn, Seedcom, Juno và Nha Khoa Kim.',
  credentials: [...FOUNDER_PROFILE.credentials],
};

const SEED_POSTS: PostEntity[] = [
  {
    id: 'post-nha-khoa-kim',
    slug: 'cach-mang-nang-suat-o-nha-khoa-kim',
    title: 'Cách mạng năng suất tại hệ thống Nha Khoa Kim khi nhân rộng chuỗi',
    excerpt:
      'Phân tích số liệu thực tế khi chuẩn hóa sơ đồ tổ chức, định biên giờ công và bộ tiêu chuẩn trải nghiệm khách hàng trên hàng chục phòng khám.',
    contentHtml:
      '<p>Khi hệ thống dịch vụ mở rộng vượt mốc 10 cơ sở, nút thắt lớn nhất không nằm ở thiếu khách hàng mới mà ở sự đứt gãy đồng bộ giữa tuyến đầu và hậu cần. Bằng cách áp dụng định biên giờ công theo khung giờ cao điểm và chuẩn hóa SOP từng vị trí, năng suất phục vụ tăng rõ rệt mà vẫn giữ vững tỷ lệ hài lòng khách hàng.</p><p>Ba bài học cốt lõi gồm: (1) Tách bạch tiêu chuẩn cứng và tiêu chuẩn mềm, (2) Gắn KPI thu nhập 3P theo hiệu suất nhóm, và (3) Thiết lập cơ chế kiểm tra vận hành tuần.</p>',
    categoryId: 'cat-case-study',
    categoryName: 'Case Study',
    authorId: SEED_AUTHOR.id,
    coverR2Key: null,
    coverAlt: 'Phân tích năng suất vận hành chuỗi Nha Khoa Kim — Nguyễn Duy Linh',
    seoTitle: 'Cách mạng năng suất tại Nha Khoa Kim | Nâng Tầm Bán Lẻ',
    seoDescription:
      'Case study chuẩn hóa sơ đồ tổ chức, định biên giờ công và năng suất vận hành chuỗi dịch vụ Nha Khoa Kim cùng chuyên gia Nguyễn Duy Linh.',
    isNoindex: false,
    status: 'published',
    publishedAt: '2026-10-15T08:00:00Z',
    updatedAt: '2026-10-15T08:00:00Z',
  },
  {
    id: 'post-11-buoc-cx',
    slug: '11-buoc-thiet-ke-trai-nghiem-khach-hang-chuoi-ban-le',
    title: '11 bước thiết kế và nuôi sống trải nghiệm khách hàng tại điểm bán',
    excerpt:
      'Ứng dụng mô hình Canvas nhu cầu khách hàng để biến trải nghiệm điểm chạm thành tăng trưởng giá trị vòng đời (CLV).',
    contentHtml:
      '<p>Trải nghiệm khách hàng không phải là khẩu hiệu treo tường mà là chuỗi điểm chạm được đo lường cụ thể từ lúc gửi xe, bước vào cửa hàng, tư vấn sản phẩm cho đến chăm sóc sau bán.</p><p>Chủ chuỗi cần xác định rõ chân dung khách hàng mục tiêu, phân biệt tiêu chuẩn cứng (vệ sinh, ánh sáng, tồn kho) và tiêu chuẩn mềm (thái độ, ngôn từ tư vấn) để nhân bản đồng nhất trên 5–19+ cửa hàng.</p>',
    categoryId: 'cat-cx',
    categoryName: 'Trải nghiệm Khách hàng',
    authorId: SEED_AUTHOR.id,
    coverR2Key: null,
    coverAlt: '11 bước xây dựng trải nghiệm khách hàng chuỗi bán lẻ',
    seoTitle: '11 bước thiết kế trải nghiệm khách hàng chuỗi bán lẻ | Nâng Tầm Bán Lẻ',
    seoDescription:
      'Hướng dẫn 11 bước thiết kế hành trình trải nghiệm khách hàng giúp tăng tỷ lệ quay lại cho chuỗi bán lẻ SME.',
    isNoindex: false,
    status: 'published',
    publishedAt: '2026-11-02T08:00:00Z',
    updatedAt: '2026-11-02T08:00:00Z',
  },
  {
    id: 'post-luong-3p-ton-kho',
    slug: 'bai-toan-luong-3p-va-quan-tri-ton-kho-chuoi-sme',
    title: 'Tháo gỡ bài toán lương 3P và kiểm soát tồn kho cho chuỗi 3–19 cửa hàng',
    excerpt:
      'Vì sao doanh thu cửa hàng tăng nhưng lợi nhuận ròng lại mỏng đi khi không kiểm soát được định biên giờ công và vòng quay hàng hóa?',
    contentHtml:
      '<p>Phần lớn chủ chuỗi SME rơi vào bẫy mở thêm điểm bán khi chưa chuẩn hóa công ca và quy hoạch tồn kho. Hàng bán chậm nằm chết dòng tiền tại kho, trong khi mã bán chạy lại thường xuyên đứt hàng vào cuối tuần.</p><p>Giải pháp thực chiến là áp dụng công thức dự báo nhu cầu theo tuần và cơ chế lương 3P gắn liền với tỷ lệ chuyển đổi và kiểm soát thất thoát.</p>',
    categoryId: 'cat-van-hanh',
    categoryName: 'Vận hành & Hàng hóa',
    authorId: SEED_AUTHOR.id,
    coverR2Key: null,
    coverAlt: 'Quản trị lương 3P và tồn kho cho chuỗi bán lẻ SME',
    seoTitle: 'Lương 3P và quản trị tồn kho cho chuỗi SME | Nâng Tầm Bán Lẻ',
    seoDescription:
      'Cách thiết kế định biên giờ công, lương thưởng 3P và kiểm soát vòng quay tồn kho cho chuỗi 3–19 cửa hàng.',
    isNoindex: false,
    status: 'published',
    publishedAt: '2026-11-20T08:00:00Z',
    updatedAt: '2026-11-20T08:00:00Z',
  },
];

const SEED_LEAD_MAGNETS: LeadMagnetEntity[] = [
  {
    id: 'lm-cx-checklist',
    slug: 'checklist-11-buoc-cx',
    title: 'Bộ Checklist 11 Bước Thiết Kế Trải Nghiệm Khách Hàng',
    description: 'Biểu mẫu rà soát 38 điểm chạm tại cửa hàng dành cho chủ chuỗi bán lẻ & F&B.',
    fileR2Key: 'templates/checklist-11-buoc-cx.pdf',
    downloadCount: 412,
  },
  {
    id: 'lm-cong-ca-3p',
    slug: 'template-dinh-bien-cong-ca-luong-3p',
    title: 'Bảng Tính Định Biên Giờ Công & Cơ Chế Lương 3P',
    description: 'File Excel mẫu tính công ca theo lưu lượng khách hàng giờ cao điểm và KPI cửa hàng trưởng.',
    fileR2Key: 'templates/dinh-bien-cong-ca-3p.xlsx',
    downloadCount: 389,
  },
  {
    id: 'lm-mat-bang',
    slug: 'checklist-tham-dinh-mat-bang',
    title: 'Checklist Thẩm Định & Đàm Phán Mặt Bằng Chuỗi',
    description: 'Bộ tiêu chí chấm điểm vị trí, lưu lượng giao thông và các điều khoản bảo vệ người thuê.',
    fileR2Key: 'templates/checklist-mat-bang.pdf',
    downloadCount: 276,
  },
];

const memoryPosts: PostEntity[] = [...SEED_POSTS];
const memoryRedirects: RedirectRule[] = [
  { id: 1, sourcePath: '/contact', targetPath: '/lien-he', statusCode: 301 },
  { id: 2, sourcePath: '/tat-tan-tat-ve-mat-bang', targetPath: '/khoa-hoc/mat-bang', statusCode: 301 },
];
const memoryLeadMagnets: LeadMagnetEntity[] = [...SEED_LEAD_MAGNETS];
const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();
const memoryMedia = new Map<string, { body: ArrayBuffer; contentType: string }>();

export class InMemoryCmsRepository implements CmsRepository {
  async listPublishedPosts(categorySlug?: string): Promise<PostEntity[]> {
    return memoryPosts.filter((p) => {
      if (p.status !== 'published') return false;
      if (categorySlug && p.categoryId !== categorySlug && !p.categoryName.toLowerCase().includes(categorySlug.toLowerCase())) {
        return false;
      }
      return true;
    });
  }

  async listAllPosts(): Promise<PostEntity[]> {
    return [...memoryPosts];
  }

  async findPostBySlug(slug: string): Promise<PostEntity | null> {
    return memoryPosts.find((p) => p.slug === slug) ?? null;
  }

  async findAuthorBySlug(slug: string): Promise<AuthorEntity | null> {
    return slug === SEED_AUTHOR.slug ? SEED_AUTHOR : null;
  }

  async upsertPost(dto: UpsertPostDto & { generatedSlug: string }): Promise<PostEntity> {
    const now = new Date().toISOString();
    const existingIdx = dto.id
      ? memoryPosts.findIndex((p) => p.id === dto.id)
      : memoryPosts.findIndex((p) => p.slug === dto.generatedSlug);

    if (existingIdx >= 0) {
      const current = memoryPosts[existingIdx];
      const updated: PostEntity = {
        ...current,
        slug: dto.generatedSlug,
        title: dto.title,
        excerpt: dto.excerpt ?? current.excerpt,
        contentHtml: dto.contentHtml,
        categoryId: dto.categoryId,
        coverR2Key: dto.coverR2Key ?? current.coverR2Key,
        coverAlt: dto.coverAlt ?? current.coverAlt,
        seoTitle: dto.seoTitle ?? dto.title,
        seoDescription: dto.seoDescription ?? dto.excerpt ?? current.seoDescription,
        isNoindex: dto.isNoindex,
        status: dto.status,
        publishedAt: dto.status === 'published' ? current.publishedAt ?? now : current.publishedAt,
        updatedAt: now,
      };
      memoryPosts[existingIdx] = updated;
      return updated;
    }

    const created: PostEntity = {
      id: dto.id ?? crypto.randomUUID(),
      slug: dto.generatedSlug,
      title: dto.title,
      excerpt: dto.excerpt ?? '',
      contentHtml: dto.contentHtml,
      categoryId: dto.categoryId,
      categoryName: dto.categoryId === 'cat-case-study' ? 'Case Study' : 'Chuyên môn Bán lẻ',
      authorId: dto.authorId ?? SEED_AUTHOR.id,
      coverR2Key: dto.coverR2Key ?? null,
      coverAlt: dto.coverAlt ?? dto.title,
      seoTitle: dto.seoTitle ?? dto.title,
      seoDescription: dto.seoDescription ?? dto.excerpt ?? dto.title,
      isNoindex: dto.isNoindex,
      status: dto.status,
      publishedAt: dto.status === 'published' ? now : null,
      updatedAt: now,
    };
    memoryPosts.unshift(created);
    return created;
  }

  async listRedirects(): Promise<RedirectRule[]> {
    return [...memoryRedirects];
  }

  async upsertRedirect(rule: Omit<RedirectRule, 'id'>): Promise<RedirectRule> {
    const idx = memoryRedirects.findIndex((r) => r.sourcePath === rule.sourcePath);
    if (idx >= 0) {
      const updated = { ...memoryRedirects[idx], ...rule };
      memoryRedirects[idx] = updated;
      return updated;
    }
    const created: RedirectRule = { id: memoryRedirects.length + 1, ...rule };
    memoryRedirects.push(created);
    return created;
  }

  async listLeadMagnets(): Promise<LeadMagnetEntity[]> {
    return [...memoryLeadMagnets];
  }

  async claimLeadMagnet(slug: string): Promise<LeadMagnetEntity | null> {
    const item = memoryLeadMagnets.find((l) => l.slug === slug);
    if (!item) return null;
    item.downloadCount += 1;
    return { ...item };
  }
}

export class KvCmsCache implements CmsCache {
  constructor(private readonly kv?: KVNamespace) {}

  async get<T>(key: string): Promise<T | null> {
    if (this.kv) {
      return this.kv.get<T>(key, 'json');
    }
    const item = memoryCache.get(key);
    if (!item || item.expiresAt < Date.now()) {
      memoryCache.delete(key);
      return null;
    }
    return item.value as T;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    if (this.kv) {
      await this.kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
      return;
    }
    memoryCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async invalidate(key: string): Promise<void> {
    if (this.kv) {
      await this.kv.delete(key);
      return;
    }
    memoryCache.delete(key);
  }
}

export class R2MediaStorage implements MediaStorage {
  constructor(private readonly bucket?: R2Bucket) {}

  async putObject(key: string, data: ArrayBuffer, contentType: string): Promise<void> {
    if (this.bucket) {
      await this.bucket.put(key, data, { httpMetadata: { contentType } });
      return;
    }
    memoryMedia.set(key, { body: data, contentType });
  }

  async getObject(key: string): Promise<{ body: ReadableStream | ArrayBuffer; contentType: string } | null> {
    if (this.bucket) {
      const obj = await this.bucket.get(key);
      if (!obj) return null;
      return {
        body: obj.body,
        contentType: obj.httpMetadata?.contentType ?? 'application/octet-stream',
      };
    }

    const mem = memoryMedia.get(key);
    if (mem) return mem;

    // Provide downloadable plain-text SOP checklist fallback for seeded lead magnets
    if (key.startsWith('templates/')) {
      const sampleText = `NANG TAM BAN LE - TAI LIEU THUC CHIEN (${key})\nCong ty TNHH Tu Van Nang Tam Ban Le - MST: 0318567520\nHotline: 0909982345\n`;
      return {
        body: new TextEncoder().encode(sampleText).buffer,
        contentType: 'text/plain; charset=utf-8',
      };
    }
    return null;
  }
}
