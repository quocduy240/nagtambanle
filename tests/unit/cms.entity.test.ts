import { describe, expect, it } from 'vitest';
import { buildArticleJsonLd, generateSeoSlug, type PostEntity } from '../../src/server/modules/cms/domain/post.entity';

describe('CMS Domain SEO Entities', () => {
  it('chuyển đổi tiêu đề tiếng Việt có dấu thành SEO slug chuẩn chữ thường', () => {
    expect(generateSeoSlug('Định biên công ca & Lương 3P tại chuỗi bán lẻ!')).toBe(
      'dinh-bien-cong-ca-luong-3p-tai-chuoi-ban-le'
    );
    expect(generateSeoSlug('  Cách mạng năng suất ở Nha Khoa Kim  ')).toBe(
      'cach-mang-nang-suat-o-nha-khoa-kim'
    );
  });

  it('sinh JSON-LD chuẩn Schema.org Article gắn thông tin chuyên gia Nguyễn Duy Linh', () => {
    const post: PostEntity = {
      id: 'p-1',
      slug: '11-buoc-cx',
      title: '11 bước thiết kế trải nghiệm khách hàng',
      excerpt: 'Tóm tắt E-E-A-T',
      contentHtml: '<p>Nội dung</p>',
      categoryId: 'cat-cx',
      categoryName: 'Trải nghiệm Khách hàng',
      authorId: 'author-nguyen-duy-linh',
      coverR2Key: null,
      coverAlt: 'CX Retail',
      seoTitle: '11 bước CX cho chuỗi bán lẻ',
      seoDescription: 'Mô tả SEO',
      isNoindex: false,
      status: 'published',
      publishedAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    };

    const jsonLd = buildArticleJsonLd(post);
    expect(jsonLd['@type']).toBe('Article');
    expect(jsonLd.headline).toBe('11 bước CX cho chuỗi bán lẻ');
    expect((jsonLd.author as { name: string }).name).toBe('Nguyễn Duy Linh');
    expect((jsonLd.publisher as { name: string }).name).toBe(
      'Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ'
    );
  });
});
