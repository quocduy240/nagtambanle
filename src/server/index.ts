import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { COMPANY_INFO, FOUNDER_PROFILE } from '../shared/constants/company';
import type { HealthResponseDto } from '../shared/contracts/index';
import { adminAiRoutes, aiAdvisorRoutes } from './modules/ai-advisor/presentation/ai-advisor.routes';
import { authRoutes } from './modules/auth/presentation/auth.routes';
import { adminCmsRoutes, cmsRoutes } from './modules/cms/presentation/cms.routes';
import { GenerateSitemapXmlUseCase, UploadMediaUseCase } from './modules/cms/application/use-cases';
import { InMemoryCmsRepository, KvCmsCache, R2MediaStorage } from './modules/cms/infrastructure/cms.repository';
import { adminCommunityRoutes, communityRoutes } from './modules/community/presentation/community.routes';
import { ActivateEnrollmentOnOrderPaidHandler } from './modules/courses/application/course.repository';
import { InMemoryCourseRepository } from './modules/courses/infrastructure/course.repository';
import { coursesRoutes, myCoursesRoutes } from './modules/courses/presentation/courses.routes';
import { adminCrmRoutes, crmRoutes } from './modules/crm/presentation/crm.routes';
import { InMemoryAuthRepository } from './modules/auth/infrastructure/d1-auth.repository';
import { QueueNotificationDispatcher, processNotificationMessage } from './modules/auth/infrastructure/queue-notification.dispatcher';
import { OrderRoomDO } from './modules/orders/infrastructure/order-room.do';
import { InMemoryOrderRepository } from './modules/orders/infrastructure/order.repository';
import { ordersRoutes } from './modules/orders/presentation/orders.routes';
import { AppError, ValidationError } from './shared/errors/app-error';
import { globalEventBus, type OrderPaidEvent } from './shared/events/event-bus';
import { requireAuth, requireRole } from './shared/middleware/auth';
import { redirectsMiddleware, seoHeadersMiddleware } from './shared/middleware/redirects';
import type { NotificationQueueMessage } from './shared/queue/notification.types';
import { injectEdgeSeoIntoHtml, resolvePublicSeoMeta } from './shared/seo/edge-ssr';
import type { AppBindings, AppVariables } from './shared/types/env';

export { OrderRoomDO };

const app = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

app.use('*', logger());
app.use(
  '*',
  secureHeaders({
    xFrameOptions: false, // Allow iframe preview inside Google AI Studio
  })
);
app.use(
  '/api/*',
  cors({
    origin: (origin) => origin || '*',
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use('*', async (c, next) => {
  c.set('requestId', crypto.randomUUID());
  await next();
});

app.use('*', redirectsMiddleware);
app.use('*', seoHeadersMiddleware);

app.onError((err, c) => {
  if (err instanceof AppError) {
    return c.json(
      {
        ok: false,
        code: err.code,
        message: err.message,
        details: err.details,
      },
      err.statusCode as 400 | 401 | 403 | 404 | 409 | 429 | 500
    );
  }

  console.error('Unhandled worker error:', err);
  return c.json(
    {
      ok: false,
      code: 'INTERNAL_ERROR',
      message: 'Hệ thống đang bận, vui lòng thử lại sau ít phút.',
    },
    500
  );
});

app.get('/api/health', async (c) => {
  let d1Status: 'connected' | 'local_fallback' = 'local_fallback';
  let kvStatus: 'connected' | 'local_fallback' = 'local_fallback';

  if (c.env.DB) {
    try {
      await c.env.DB.prepare('SELECT 1').first();
      d1Status = 'connected';
    } catch {
      d1Status = 'local_fallback';
    }
  }

  const kvNamespace = c.env.CACHE_KV ?? c.env.KV;
  if (kvNamespace) {
    try {
      await kvNamespace.get('health:ping');
      kvStatus = 'connected';
    } catch {
      kvStatus = 'local_fallback';
    }
  }

  const payload: HealthResponseDto = {
    ok: true,
    service: COMPANY_INFO.brandName,
    architecture: 'modular-monolith-v2',
    environment: c.env.ENVIRONMENT ?? 'development',
    checks: {
      d1: d1Status,
      kv: kvStatus,
    },
    modules: ['auth', 'cms', 'courses', 'orders', 'crm', 'community', 'ai-advisor'],
    timestamp: new Date().toISOString(),
  };
  return c.json(payload);
});

app.route('/api/auth', authRoutes);
app.route('/api/cms', cmsRoutes);
app.route('/api/admin/cms', adminCmsRoutes);
app.route('/api/courses', coursesRoutes);
app.route('/api/my-courses', myCoursesRoutes);
app.route('/api/orders', ordersRoutes);
app.route('/api/crm', crmRoutes);
app.route('/api/admin', adminCrmRoutes);
app.route('/api/community', communityRoutes);
app.route('/api/admin/community', adminCommunityRoutes);
app.route('/api/ai', aiAdvisorRoutes);
app.route('/api/ai-advisor', aiAdvisorRoutes);
app.route('/api/admin/ai', adminAiRoutes);

const sharedCourseEnrollmentRepo = new InMemoryCourseRepository();
const sharedAuthRepo = new InMemoryAuthRepository();
globalEventBus.subscribe<OrderPaidEvent>('order.paid', async (event) => {
  const handler = new ActivateEnrollmentOnOrderPaidHandler(
    sharedAuthRepo,
    sharedCourseEnrollmentRepo,
    sharedCourseEnrollmentRepo,
    new QueueNotificationDispatcher(),
    COMPANY_INFO.domain
  );
  await handler.handle(event);
});

app.get('/robots.txt', (c) => {
  const appUrl = c.env.APP_URL ?? COMPANY_INFO.domain;
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /cam-on-dang-ky',
    'Disallow: /checkout',
    'Disallow: /admin',
    'Disallow: /community',
    'Disallow: /api/',
    `Sitemap: ${appUrl}/sitemap.xml`,
  ].join('\n');
  return c.text(content);
});

app.post('/api/upload', requireAuth, requireRole('admin', 'instructor'), async (c) => {
  const formData = await c.req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || !(file instanceof File)) {
    throw new ValidationError('Không có file hợp lệ để tải lên R2');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new ValidationError('Dung lượng tệp tối đa là 10MB');
  }

  const bucket = c.env.STORAGE ?? c.env.R2;
  const uploaded = await new UploadMediaUseCase(new R2MediaStorage(bucket)).execute({
    fileName: file.name,
    contentType: file.type || 'application/octet-stream',
    bytes: await file.arrayBuffer(),
  });

  return c.json({
    success: true,
    key: uploaded.key,
    url: `/api/files/${uploaded.key}`,
    mediaUrl: uploaded.rawUrl,
  });
});

app.get('/api/files/*', async (c) => {
  const key = new URL(c.req.url).pathname.replace(/^\/api\/files\//, '');
  const storage = new R2MediaStorage(c.env.STORAGE ?? c.env.R2);
  const obj = await storage.getObject(key);
  if (!obj) {
    return c.json({ error: 'Không tìm thấy file' }, 404);
  }
  return new Response(obj.body, {
    headers: {
      'Content-Type': obj.contentType,
      'Cache-Control': 'public, max-age=86400',
    },
  });
});

app.get('/sitemap.xml', async (c) => {
  const appUrl = c.env.APP_URL ?? COMPANY_INFO.domain;
  const xml = await new GenerateSitemapXmlUseCase(
    new InMemoryCmsRepository(),
    new KvCmsCache(c.env.CACHE_KV ?? c.env.KV)
  ).execute(appUrl);
  return c.body(xml, 200, { 'content-type': 'application/xml; charset=utf-8' });
});

app.get('/media/*', async (c) => {
  const key = new URL(c.req.url).pathname.replace(/^\/media\//, '');
  const storage = new R2MediaStorage(c.env.STORAGE ?? c.env.R2);
  const obj = await storage.getObject(key);
  if (!obj) {
    return c.notFound();
  }
  return new Response(obj.body, {
    headers: {
      'Content-Type': obj.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
});

app.get('*', async (c) => {
  if (c.env.ASSETS) {
    const url = new URL(c.req.url);
    const pathname = url.pathname;
    let assetResponse = await c.env.ASSETS.fetch(c.req.raw);
    const looksLikeStaticFile = /\.[a-z0-9]{1,8}$/i.test(pathname);
    if (assetResponse.status === 404 && !looksLikeStaticFile) {
      const indexUrl = new URL('/index.html', url.origin);
      assetResponse = await c.env.ASSETS.fetch(new Request(indexUrl.toString(), { method: 'GET' }));
    }

    const contentType = assetResponse.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      const rawHtml = await assetResponse.text();
      const appUrl = c.env.APP_URL ?? COMPANY_INFO.domain;
      const seoMeta = resolvePublicSeoMeta(pathname, appUrl);
      const ssrHtml = injectEdgeSeoIntoHtml(rawHtml, seoMeta);
      const headers = new Headers(assetResponse.headers);
      if (seoMeta.noindex) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }
      return new Response(ssrHtml, { status: 200, headers });
    }
    return assetResponse;
  }

  return c.json({
    service: COMPANY_INFO.brandName,
    founder: FOUNDER_PROFILE.name,
    message: 'Edge SSR & API Gateway ready',
  });
});

export { app };

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<NotificationQueueMessage>, env: AppBindings): Promise<void> {
    for (const message of batch.messages) {
      await processNotificationMessage(message.body, env);
      message.ack();
    }
  },
  async scheduled(_event: ScheduledEvent, env: AppBindings): Promise<void> {
    const orderRepo = new InMemoryOrderRepository();
    await orderRepo.expirePendingOrders(new Date().toISOString());

    const expiring = await sharedCourseEnrollmentRepo.findExpiringEnrollments();
    const dispatcher = new QueueNotificationDispatcher(env.NOTIFICATION_QUEUE, env);
    for (const item of expiring) {
      await dispatcher.dispatch({
        type: 'SYNC_EXPIRY_REMINDER',
        email: item.email,
        customerName: item.fullName,
        courseTitle: item.courseTitle,
        daysRemaining: item.daysRemaining,
      });
    }
  },
};
