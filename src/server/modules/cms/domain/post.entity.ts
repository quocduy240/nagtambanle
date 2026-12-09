import { COMPANY_INFO, FOUNDER_PROFILE } from '../../../../shared/constants/company';
import type { CourseEntity } from '../../courses/domain/course.entity';

export interface AuthorEntity {
  id: string;
  slug: string;
  displayName: string;
  headline: string;
  bio: string;
  credentials: string[];
}

export interface PostEntity {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  categoryId: string;
  categoryName: string;
  authorId: string;
  coverR2Key: string | null;
  coverAlt: string;
  seoTitle: string;
  seoDescription: string;
  isNoindex: boolean;
  status: 'draft' | 'published' | 'archived';
  publishedAt: string | null;
  updatedAt: string;
}

export interface LeadMagnetEntity {
  id: string;
  slug: string;
  title: string;
  description: string;
  fileR2Key: string;
  downloadCount: number;
}

export function generateSeoSlug(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function buildArticleJsonLd(
  post: PostEntity,
  author: AuthorEntity = {
    id: 'author-nguyen-duy-linh',
    slug: FOUNDER_PROFILE.slug,
    displayName: FOUNDER_PROFILE.name,
    headline: FOUNDER_PROFILE.headline,
    bio: FOUNDER_PROFILE.headline,
    credentials: [...FOUNDER_PROFILE.credentials],
  },
  appUrl: string = COMPANY_INFO.domain
): Record<string, unknown> {
  const base = appUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt ?? post.updatedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: `${base}/kien-thuc/${post.slug}`,
    author: {
      '@type': 'Person',
      name: author.displayName,
      jobTitle: author.headline,
      url: `${base}/tac-gia/${author.slug}`,
    },
    publisher: {
      '@type': 'Organization',
      name: COMPANY_INFO.legalName,
      url: base,
    },
  };
}

export function buildCourseJsonLd(
  course: CourseEntity,
  appUrl: string = COMPANY_INFO.domain
): Record<string, unknown> {
  const base = appUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.subtitle,
    url: `${base}/khoa-hoc/${course.slug}`,
    provider: {
      '@type': 'Organization',
      name: COMPANY_INFO.legalName,
      sameAs: base,
    },
    offers: {
      '@type': 'Offer',
      price: course.priceVnd,
      priceCurrency: 'VND',
      availability: 'https://schema.org/InStock',
    },
  };
}
