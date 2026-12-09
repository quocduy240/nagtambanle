import { COMPANY_INFO, INITIAL_COURSES } from '../../../../shared/constants/company';
import type { ClaimLeadMagnetDto, UpsertPostDto } from '../../../../shared/contracts/index';
import { NotFoundError } from '../../../shared/errors/app-error';
import type { EventBus } from '../../../shared/events/event-bus';
import { generateSeoSlug, type LeadMagnetEntity, type PostEntity } from '../domain/post.entity';
import type { CmsCache, CmsRepository, MediaStorage, RedirectRule } from './ports';

export class ListPublicPostsUseCase {
  constructor(private readonly repo: CmsRepository) {}

  async execute(categorySlug?: string): Promise<PostEntity[]> {
    return this.repo.listPublishedPosts(categorySlug);
  }
}

export class GetPublicPostUseCase {
  constructor(
    private readonly repo: CmsRepository,
    private readonly cache: CmsCache
  ) {}

  async execute(slug: string): Promise<PostEntity | null> {
    const cacheKey = `cms:post:${slug}`;
    const cached = await this.cache.get<PostEntity>(cacheKey);
    if (cached) return cached;

    const post = await this.repo.findPostBySlug(slug);
    if (post && post.status === 'published') {
      await this.cache.set(cacheKey, post, 300);
      return post;
    }
    return null;
  }
}

export class AdminUpsertPostUseCase {
  constructor(
    private readonly repo: CmsRepository,
    private readonly cache: CmsCache,
    private readonly eventBus: EventBus
  ) {}

  async execute(dto: UpsertPostDto): Promise<PostEntity> {
    const generatedSlug = dto.slug ? generateSeoSlug(dto.slug) : generateSeoSlug(dto.title);
    const saved = await this.repo.upsertPost({ ...dto, generatedSlug });
    await this.cache.invalidate(`cms:post:${saved.slug}`);
    await this.cache.invalidate('cms:sitemap.xml');

    if (saved.status === 'published') {
      await this.eventBus.publish({
        type: 'post.published',
        occurredAt: new Date().toISOString(),
        payload: {
          postId: saved.id,
          slug: saved.slug,
          title: saved.title,
        },
      });
    }

    return saved;
  }
}

export class GenerateSitemapXmlUseCase {
  constructor(
    private readonly repo: CmsRepository,
    private readonly cache: CmsCache
  ) {}

  async execute(appUrl: string = COMPANY_INFO.domain): Promise<string> {
    const cached = await this.cache.get<string>('cms:sitemap.xml');
    if (cached) return cached;

    const base = appUrl.replace(/\/$/, '');
    const staticPaths = ['/', '/khoa-hoc', '/coaching', '/sach', '/kien-thuc', '/qua-tang', '/lien-he'];
    const coursePaths = INITIAL_COURSES.map((c) => `/khoa-hoc/${c.slug}`);
    const posts = await this.repo.listPublishedPosts();
    const postPaths = posts.filter((p) => !p.isNoindex).map((p) => `/kien-thuc/${p.slug}`);

    const allUrls = [...staticPaths, ...coursePaths, ...postPaths];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}
</urlset>`;

    await this.cache.set('cms:sitemap.xml', xml, 600);
    return xml;
  }
}

export class ResolveRedirectUseCase {
  constructor(private readonly repo: CmsRepository) {}

  async execute(pathname: string): Promise<RedirectRule | null> {
    const rules = await this.repo.listRedirects();
    return rules.find((r) => r.sourcePath === pathname) ?? null;
  }
}

export class ClaimLeadMagnetUseCase {
  constructor(private readonly repo: CmsRepository) {}

  async execute(slug: string, _dto: ClaimLeadMagnetDto): Promise<{ item: LeadMagnetEntity; downloadUrl: string }> {
    const item = await this.repo.claimLeadMagnet(slug);
    if (!item) {
      throw new NotFoundError('Không tìm thấy tài nguyên quà tặng');
    }
    return {
      item,
      downloadUrl: `/media/${item.fileR2Key}`,
    };
  }
}

export class UploadMediaUseCase {
  constructor(private readonly storage: MediaStorage) {}

  async execute(input: { fileName: string; contentType: string; bytes: ArrayBuffer }) {
    const cleanSlug = generateSeoSlug(input.fileName.replace(/\.[^.]+$/, ''));
    const ext = input.fileName.split('.').pop()?.toLowerCase() || 'webp';
    const key = `uploads/${Date.now()}-${cleanSlug}.${ext}`;
    await this.storage.putObject(key, input.bytes, input.contentType);
    return {
      key,
      rawUrl: `/media/${key}`,
      cdnUrl: `/cdn-cgi/image/format=auto,quality=85/media/${key}`,
    };
  }
}
