import { Hono } from 'hono';
import { FOUNDER_PROFILE } from '../../../../shared/constants/company';
import { CmsContracts } from '../../../../shared/contracts/index';
import { NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import { globalEventBus } from '../../../shared/events/event-bus';
import { requireAuth, requireRole } from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import {
  AdminUpsertPostUseCase,
  ClaimLeadMagnetUseCase,
  GetPublicPostUseCase,
  ListPublicPostsUseCase,
  UploadMediaUseCase,
} from '../application/use-cases';
import { buildArticleJsonLd } from '../domain/post.entity';
import { InMemoryCmsRepository, KvCmsCache, R2MediaStorage } from '../infrastructure/cms.repository';

export const cmsRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
export const adminCmsRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const sharedCmsRepo = new InMemoryCmsRepository();

cmsRoutes.get('/author', (c) => {
  return c.json({ author: FOUNDER_PROFILE });
});

cmsRoutes.get('/authors/:slug', async (c) => {
  const author = await sharedCmsRepo.findAuthorBySlug(c.req.param('slug'));
  if (!author) {
    throw new NotFoundError('Không tìm thấy thông tin tác giả');
  }
  return c.json({ item: author });
});

cmsRoutes.get('/posts', async (c) => {
  const category = c.req.query('category') || undefined;
  const items = await new ListPublicPostsUseCase(sharedCmsRepo).execute(category);
  return c.json({ items });
});

cmsRoutes.get('/posts/:slug', async (c) => {
  const slug = c.req.param('slug');
  const post = await new GetPublicPostUseCase(sharedCmsRepo, new KvCmsCache(c.env.CACHE_KV)).execute(slug);
  if (!post) {
    throw new NotFoundError('Không tìm thấy bài viết');
  }
  const author = (await sharedCmsRepo.findAuthorBySlug(FOUNDER_PROFILE.slug)) ?? undefined;
  return c.json({
    item: post,
    jsonLd: buildArticleJsonLd(post, author, c.env.APP_URL),
  });
});

cmsRoutes.get('/lead-magnets', async (c) => {
  const items = await sharedCmsRepo.listLeadMagnets();
  return c.json({ items });
});

cmsRoutes.post('/lead-magnets/:slug/claim', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CmsContracts.ClaimLeadMagnetSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Vui lòng nhập đầy đủ họ tên và email để nhận tài liệu', parsed.error.flatten());
  }

  const result = await new ClaimLeadMagnetUseCase(sharedCmsRepo).execute(
    c.req.param('slug'),
    parsed.data
  );
  return c.json({ ok: true, ...result });
});

adminCmsRoutes.use('*', requireAuth, requireRole('admin', 'instructor'));

adminCmsRoutes.get('/posts', async (c) => {
  const items = await sharedCmsRepo.listAllPosts();
  return c.json({ items });
});

adminCmsRoutes.post('/posts', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CmsContracts.UpsertPostSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Dữ liệu bài viết không hợp lệ', parsed.error.flatten());
  }

  const saved = await new AdminUpsertPostUseCase(
    sharedCmsRepo,
    new KvCmsCache(c.env.CACHE_KV),
    globalEventBus
  ).execute(parsed.data);

  return c.json({ ok: true, item: saved }, 201);
});

adminCmsRoutes.get('/redirects', async (c) => {
  const items = await sharedCmsRepo.listRedirects();
  return c.json({ items });
});

adminCmsRoutes.post('/redirects', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CmsContracts.UpsertRedirectSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Quy tắc chuyển hướng 301 không hợp lệ', parsed.error.flatten());
  }

  const saved = await sharedCmsRepo.upsertRedirect(parsed.data);
  if (c.env.CACHE_KV) {
    await c.env.CACHE_KV.put(`redirect:${saved.sourcePath}`, saved.targetPath);
  }
  return c.json({ ok: true, item: saved }, 201);
});

adminCmsRoutes.post('/media', async (c) => {
  const formData = await c.req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || !(file instanceof File)) {
    throw new ValidationError('Vui lòng chọn tệp ảnh hợp lệ để tải lên');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new ValidationError('Kích thước ảnh vượt quá giới hạn tối đa 5MB');
  }

  const bytes = await file.arrayBuffer();
  const uploaded = await new UploadMediaUseCase(new R2MediaStorage(c.env.STORAGE)).execute({
    fileName: file.name,
    contentType: file.type || 'image/webp',
    bytes,
  });

  return c.json({ ok: true, ...uploaded }, 201);
});
