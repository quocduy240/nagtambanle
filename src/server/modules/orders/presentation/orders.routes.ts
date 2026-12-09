import { Hono, type Context } from 'hono';
import { COMPANY_INFO } from '../../../../shared/constants/company';
import { CreateOrderRequestSchema, OrderContracts } from '../../../../shared/contracts/index';
import { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import { globalEventBus } from '../../../shared/events/event-bus';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { CloudflareTurnstileVerifier } from '../../auth/infrastructure/turnstile.verifier';
import {
  CreateVietQROrderUseCase,
  HandleSePayWebhookUseCase,
} from '../application/order.use-cases';
import {
  D1OrderRepository,
  DurableObjectOrderRoomNotifier,
  InMemoryOrderRepository,
} from '../infrastructure/order.repository';

export const ordersRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

function resolveOrderRepo(env: AppBindings) {
  return env.DB ? new D1OrderRepository(env.DB) : new InMemoryOrderRepository();
}

async function handleCreateOrder(c: Context<{ Bindings: AppBindings; Variables: AppVariables }>) {
  const body = await c.req.json().catch(() => null);
  const parsed = CreateOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Thông tin đăng ký chưa hợp lệ', parsed.error.flatten());
  }

  const repo = resolveOrderRepo(c.env);
  const useCase = new CreateVietQROrderUseCase(
    repo,
    repo,
    new CloudflareTurnstileVerifier(c.env.TURNSTILE_SECRET_KEY),
    new FunnelTracker(c.env.FUNNEL_METRICS)
  );

  const order = await useCase.execute({
    courseId: parsed.data.courseId,
    customerName: parsed.data.customerName,
    customerEmail: parsed.data.customerEmail,
    customerPhone: parsed.data.customerPhone,
    vatInvoice: parsed.data.vatInvoice,
    turnstileToken: parsed.data.turnstileToken,
    clientIp: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
    bankBin: c.env.BANK_BIN ?? '970415',
    bankAccountNo: c.env.BANK_ACCOUNT_NO ?? '0909982345',
    bankAccountName: c.env.BANK_ACCOUNT_NAME ?? COMPANY_INFO.legalName,
  });

  return c.json(
    {
      item: {
        ...order,
        wsUrl: c.env.ORDER_ROOM ? order.wsUrl : '',
      },
    },
    201
  );
}

ordersRoutes.post('/', handleCreateOrder);
ordersRoutes.post('/vietqr', handleCreateOrder);

ordersRoutes.get('/:orderCode/ws', async (c) => {
  const orderCode = c.req.param('orderCode');
  if (c.env.ORDER_ROOM) {
    const id = c.env.ORDER_ROOM.idFromName(orderCode);
    const stub = c.env.ORDER_ROOM.get(id);
    return stub.fetch(c.req.raw);
  }
  return c.json(
    {
      ok: false,
      message: 'WebSocket Durable Object chỉ khả dụng trên Cloudflare Edge; sử dụng /status fallback.',
    },
    426
  );
});

ordersRoutes.get('/:orderCode/status', async (c) => {
  const orderCode = c.req.param('orderCode');
  const repo = resolveOrderRepo(c.env);
  const order = await repo.findByOrderCode(orderCode);
  if (!order) {
    throw new NotFoundError('Không tìm thấy mã đơn hàng');
  }
  return c.json({
    orderCode: order.orderCode,
    paymentStatus: order.paymentStatus,
    paidAt: order.paidAt,
    redirectUrl: order.paymentStatus === 'paid' ? `/cam-on-dang-ky?code=${order.orderCode}` : null,
  });
});

ordersRoutes.get('/:orderCode', async (c) => {
  const orderCode = c.req.param('orderCode');
  const repo = resolveOrderRepo(c.env);
  const order = await repo.findByOrderCode(orderCode);
  if (!order) {
    throw new NotFoundError('Không tìm thấy mã đơn hàng');
  }
  return c.json({ item: order });
});

ordersRoutes.post('/webhooks/sepay', async (c) => {
  const rawPayload = await c.req.text();
  let jsonBody: unknown = null;
  try {
    jsonBody = JSON.parse(rawPayload);
  } catch {
    throw new ValidationError('Payload webhook không đúng định dạng JSON');
  }

  const parsed = OrderContracts.SePayWebhookSchema.safeParse(jsonBody);
  if (!parsed.success) {
    throw new ValidationError('Dữ liệu webhook SePay không hợp lệ', parsed.error.flatten());
  }

  const repo = resolveOrderRepo(c.env);
  const useCase = new HandleSePayWebhookUseCase(
    repo,
    new DurableObjectOrderRoomNotifier(c.env.ORDER_ROOM),
    globalEventBus,
    new FunnelTracker(c.env.FUNNEL_METRICS),
    c.env.SEPAY_WEBHOOK_SECRET
  );

  const result = await useCase.execute({
    authHeader: c.req.header('Authorization'),
    payload: parsed.data,
    rawPayload,
  });

  return c.json(result);
});
