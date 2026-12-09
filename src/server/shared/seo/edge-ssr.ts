import { COMPANY_INFO, FOUNDER_PROFILE, INITIAL_COURSES } from '../../../shared/constants/company';

export interface EdgeSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function resolvePublicSeoMeta(pathname: string, appUrl: string): EdgeSeoMeta {
  const normalizedUrl = appUrl.replace(/\/$/, '');

  if (
    pathname.startsWith('/cam-on-dang-ky') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/community')
  ) {
    return {
      title: `${COMPANY_INFO.brandName} — Khu vực học tập & thanh toán`,
      description: COMPANY_INFO.legalName,
      canonicalUrl: `${normalizedUrl}${pathname}`,
      noindex: true,
    };
  }

  if (pathname.startsWith('/khoa-hoc/')) {
    const slug = pathname.replace('/khoa-hoc/', '').replace(/\/$/, '');
    const course = INITIAL_COURSES.find((c) => c.slug === slug);
    if (course) {
      return {
        title: `${course.title} — ${COMPANY_INFO.brandName}`,
        description: course.subtitle,
        canonicalUrl: `${normalizedUrl}/khoa-hoc/${course.slug}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.title,
          description: course.subtitle,
          provider: {
            '@type': 'Organization',
            name: COMPANY_INFO.legalName,
            sameAs: normalizedUrl,
          },
          offers: {
            '@type': 'Offer',
            price: course.priceVnd,
            priceCurrency: 'VND',
            availability: 'https://schema.org/InStock',
          },
        },
      };
    }
  }

  if (pathname === '/sach' || pathname === '/sach/') {
    return {
      title: `Sách ${FOUNDER_PROFILE.book.title} — ${FOUNDER_PROFILE.name}`,
      description: `${FOUNDER_PROFILE.book.title} (${FOUNDER_PROFILE.book.publisher}, ${FOUNDER_PROFILE.book.pages} trang) — Hệ thống 11 bước thiết kế trải nghiệm khách hàng thực chiến.`,
      canonicalUrl: `${normalizedUrl}/sach`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Book',
        name: FOUNDER_PROFILE.book.title,
        author: { '@type': 'Person', name: FOUNDER_PROFILE.name },
        publisher: FOUNDER_PROFILE.book.publisher,
        numberOfPages: FOUNDER_PROFILE.book.pages,
      },
    };
  }

  return {
    title: `${COMPANY_INFO.brandName} — Đào Tạo Vận Hành Chuỗi Bán Lẻ Thực Chiến`,
    description: `${FOUNDER_PROFILE.headline}. Hệ thống khóa học CX, Quản trị Hàng hóa, Vận hành Nội bộ và Coaching 1-1.`,
    canonicalUrl: `${normalizedUrl}${pathname === '/' ? '' : pathname}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: FOUNDER_PROFILE.name,
      jobTitle: FOUNDER_PROFILE.title,
      description: FOUNDER_PROFILE.headline,
      worksFor: {
        '@type': 'Organization',
        name: COMPANY_INFO.legalName,
        taxID: COMPANY_INFO.taxId,
      },
    },
  };
}

export function injectEdgeSeoIntoHtml(html: string, meta: EdgeSeoMeta): string {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeCanonical = escapeHtml(meta.canonicalUrl);

  const robotsTag = meta.noindex
    ? '<meta name="robots" content="noindex, nofollow" />'
    : '<meta name="robots" content="index, follow" />';

  const jsonLdTag = meta.jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';

  const injectedHead = `
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <link rel="canonical" href="${safeCanonical}" />
    ${robotsTag}
    ${jsonLdTag}
  `;

  return html
    .replace(/<title>.*?<\/title>/is, '')
    .replace(/<meta\s+name="description"[^>]*>/is, '')
    .replace(/<meta\s+property="og:title"[^>]*>/is, '')
    .replace(/<meta\s+property="og:description"[^>]*>/is, '')
    .replace('</head>', `${injectedHead}\n  </head>`);
}
