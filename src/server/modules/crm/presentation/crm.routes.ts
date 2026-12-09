import { Hono } from 'hono';
import {
  CoachingLeadRequestSchema,
  CourseContracts,
  CrmContracts,
} from '../../../../shared/contracts/index';
import { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import { globalEventBus } from '../../../shared/events/event-bus';
import { requireAuth, requireRole } from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { QueueNotificationDispatcher } from '../../auth/infrastructure/queue-notification.dispatcher';
import { CloudflareTurnstileVerifier } from '../../auth/infrastructure/turnstile.verifier';
import {
  D1CourseRepository,
  InMemoryCourseRepository,
} from '../../courses/infrastructure/course.repository';
import {
  D1OrderRepository,
  DurableObjectOrderRoomNotifier,
  InMemoryOrderRepository,
} from '../../orders/infrastructure/order.repository';
import {
  AdminManualApproveOrderUseCase,
  QueryFunnelAnalyticsUseCase,
  SubmitCoachingLeadUseCase,
  UpdateCoachingLeadStatusUseCase,
} from '../application/use-cases';
import {
  D1CoachingLeadRepository,
  InMemoryCoachingLeadRepository,
} from '../infrastructure/coaching-lead.repository';

export const crmRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
export const adminCrmRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

function resolveLeadRepo(env: AppBindings) {
  return env.DB ? new D1CoachingLeadRepository(env.DB) : new InMemoryCoachingLeadRepository();
}

function resolveOrderRepo(env: AppBindings) {
  return env.DB ? new D1OrderRepository(env.DB) : new InMemoryOrderRepository();
}

function resolveCourseRepo(env: AppBindings) {
  return env.DB ? new D1CourseRepository(env.DB) : new InMemoryCourseRepository();
}

crmRoutes.post('/coaching-leads', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CoachingLeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Vui lòng kiểm tra lại thông tin tư vấn', parsed.error.flatten());
  }

  const useCase = new SubmitCoachingLeadUseCase(
    resolveLeadRepo(c.env),
    new CloudflareTurnstileVerifier(c.env.TURNSTILE_SECRET_KEY),
    new QueueNotificationDispatcher(c.env.NOTIFICATION_QUEUE, c.env),
    globalEventBus
  );

  const lead = await useCase.execute({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    brandName: parsed.data.brandName,
    storeCountRange: parsed.data.storeCountRange,
    painPoint: parsed.data.painPoint,
    turnstileToken: parsed.data.turnstileToken,
    clientIp: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
  });

  return c.json(
    {
      item: lead,
      message:
        'Đã ghi nhận yêu cầu tư vấn Coaching 1-1. Đội ngũ sẽ liên hệ qua Zalo/Điện thoại trong 24 giờ làm việc.',
    },
    201
  );
});

adminCrmRoutes.use('*', requireAuth, requireRole('admin', 'instructor'));

adminCrmRoutes.get('/analytics/funnel', async (c) => {
  const daysParam = c.req.query('days') === '30' ? 30 : 7;
  const datasetName =
    c.env.ENVIRONMENT === 'staging' ? 'nangtambanle_funnel_staging' : 'nangtambanle_funnel_v2';

  const summary = await new QueryFunnelAnalyticsUseCase(
    new FunnelTracker(c.env.FUNNEL_METRICS),
    c.env.CF_ACCOUNT_ID,
    c.env.CF_API_TOKEN,
    datasetName
  ).execute(daysParam);

  return c.json({ item: summary });
});

adminCrmRoutes.get('/orders', async (c) => {
  const statusFilter = c.req.query('status') || '';
  const all = await resolveOrderRepo(c.env).listAll();
  const items = statusFilter ? all.filter((o) => o.paymentStatus === statusFilter) : all;
  return c.json({ items });
});

adminCrmRoutes.post('/orders/:orderCode/approve', async (c) => {
  const orderCode = c.req.param('orderCode');
  const updated = await new AdminManualApproveOrderUseCase(
    resolveOrderRepo(c.env),
    new DurableObjectOrderRoomNotifier(c.env.ORDER_ROOM),
    globalEventBus,
    new FunnelTracker(c.env.FUNNEL_METRICS)
  ).execute(orderCode);

  return c.json({ ok: true, item: updated });
});

adminCrmRoutes.get('/coaching-leads', async (c) => {
  const items = await resolveLeadRepo(c.env).listAll();
  return c.json({ items });
});

adminCrmRoutes.patch('/coaching-leads/:id', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CrmContracts.UpdateLeadStatusSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Trạng thái pipeline không hợp lệ', parsed.error.flatten());
  }

  const updated = await new UpdateCoachingLeadStatusUseCase(resolveLeadRepo(c.env)).execute(
    c.req.param('id'),
    parsed.data.status
  );
  return c.json({ ok: true, item: updated });
});

adminCrmRoutes.patch('/courses/:courseId', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CourseContracts.UpdateCourseSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Thông tin cập nhật khóa học không hợp lệ', parsed.error.flatten());
  }

  const updated = await resolveCourseRepo(c.env).updateCourse(c.req.param('courseId'), parsed.data);
  if (!updated) {
    throw new NotFoundError('Không tìm thấy khóa học cần cập nhật');
  }
  return c.json({ ok: true, item: updated });
});
