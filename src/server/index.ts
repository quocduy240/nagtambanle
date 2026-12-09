import { Hono } from 'hono';
import { COMPANY_INFO, FOUNDER_PROFILE } from '../shared/constants/company';
import type { HealthResponseDto } from '../shared/contracts/index';
import { aiAdvisorRoutes } from './modules/ai-advisor/presentation/ai-advisor.routes';
import { authRoutes } from './modules/auth/presentation/auth.routes';
import { cmsRoutes } from './modules/cms/presentation/cms.routes';
import { communityRoutes } from './modules/community/presentation/community.routes';
import { coursesRoutes } from './modules/courses/presentation/courses.routes';
import { crmRoutes } from './modules/crm/presentation/crm.routes';
import { OrderRoomDO } from './modules/orders/infrastructure/order-room-do';
import { ordersRoutes } from './modules/orders/presentation/orders.routes';
import { AppError } from './shared/errors/app-error';
import { redirectsMiddleware, seoHeadersMiddleware } from './shared/middleware/redirects';
import type { AppBindings, AppVariables, NotificationQueuePayload } from './shared/types/env';

export { OrderRoomDO };

const app = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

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
      err.statusCode as 400 | 401 | 403 | 404 | 409 | 500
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

app.get('/api/health', (c) => {
  const payload: HealthResponseDto = {
    ok: true,
    service: COMPANY_INFO.brandName,
    architecture: 'modular-monolith-v2',
    environment: c.env.ENVIRONMENT ?? 'development',
    modules: ['auth', 'cms', 'courses', 'orders', 'crm', 'community', 'ai-advisor'],
    timestamp: new Date().toISOString(),
  };
  return c.json(payload);
});

app.route('/api/auth', authRoutes);
app.route('/api/cms', cmsRoutes);
app.route('/api/courses', coursesRoutes);
app.route('/api/orders', ordersRoutes);
app.route('/api/crm', crmRoutes);
app.route('/api/community', communityRoutes);
app.route('/api/ai-advisor', aiAdvisorRoutes);

app.get('/robots.txt', (c) => {
  const appUrl = c.env.APP_URL ?? COMPANY_INFO.domain;
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /cam-on-dang-ky',
    'Disallow: /checkout',
    'Disallow: /admin',
    'Disallow: /community',
    `Sitemap: ${appUrl}/sitemap.xml`,
  ].join('\n');
  return c.text(content);
});

app.get('/sitemap.xml', (c) => {
  const appUrl = c.env.APP_URL ?? COMPANY_INFO.domain;
  const publicRoutes = [
    '/',
    '/khoa-hoc',
    '/coaching',
    '/sach',
    '/kien-thuc',
    '/qua-tang',
    '/lien-he',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes.map((route) => `  <url><loc>${appUrl}${route}</loc></url>`).join('\n')}
</urlset>`;
  return c.body(xml, 200, { 'content-type': 'application/xml; charset=utf-8' });
});

app.get('*', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }

  return c.json({
    service: COMPANY_INFO.brandName,
    founder: FOUNDER_PROFILE.name,
    message: 'API Gateway ready',
  });
});

export { app };

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<NotificationQueuePayload>): Promise<void> {
    for (const message of batch.messages) {
      message.ack();
    }
  },
  async scheduled(): Promise<void> {
    // Daily 09:00 VN (02:00 UTC): course expiration reminders & stale order cleanup
  },
};
