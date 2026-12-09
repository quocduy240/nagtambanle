import { describe, expect, it, vi } from 'vitest';
import { FunnelTracker } from '../../src/server/shared/analytics/funnel-tracker';
import { EventBus } from '../../src/server/shared/events/event-bus';
import { ConflictError } from '../../src/server/shared/errors/app-error';
import {
  CreateVietQROrderUseCase,
  HandleSePayWebhookUseCase,
  type OrderCourseLookup,
  type OrderRepository,
  type OrderRoomNotifier,
} from '../../src/server/modules/orders/application/order.use-cases';
import type { OrderEntity } from '../../src/server/modules/orders/domain/order.entity';

function createMockRepos() {
  const orders = new Map<string, OrderEntity>();
  const webhookKeys = new Set<string>();

  const orderRepo: OrderRepository = {
    create: async (order) => {
      orders.set(order.orderCode, order);
      return order;
    },
    findByOrderCode: async (code) => orders.get(code) ?? null,
    listAll: async () => Array.from(orders.values()),
    recordWebhookIfNew: async (input) => {
      const key = `${input.provider}:${input.bankTxnId}`;
      if (webhookKeys.has(key)) return false;
      webhookKeys.add(key);
      return true;
    },
    markPaidIfPending: async (code, paidAt) => {
      const current = orders.get(code);
      if (!current || current.paymentStatus !== 'pending') return null;
      const updated: OrderEntity = { ...current, paymentStatus: 'paid', paidAt };
      orders.set(code, updated);
      return updated;
    },
    expirePendingOrders: async () => 0,
  };

  const courseLookup: OrderCourseLookup = {
    findCourseForOrder: async (courseId) =>
      courseId === 'course-combo-vip'
        ? {
            id: 'course-combo-vip',
            slug: 'combo-vip-10-tuan',
            title: 'Combo VIP Online — 10 Tuần Nâng Cấp Chuỗi',
            priceVnd: 12900000,
          }
        : null,
  };

  const notifier: OrderRoomNotifier = {
    notifyPaid: vi.fn(async () => {}),
  };

  return { orderRepo, courseLookup, notifier };
}

describe('Orders UseCases (VietQR + SePay Webhook + OrderRoomDO)', () => {
  it('tạo đơn VietQR thành công với QR URL đúng số tiền và mã đối soát', async () => {
    const { orderRepo, courseLookup } = createMockRepos();
    const useCase = new CreateVietQROrderUseCase(
      orderRepo,
      courseLookup,
      { verify: async () => true },
      new FunnelTracker()
    );

    const created = await useCase.execute({
      courseId: 'course-combo-vip',
      customerName: 'Trần Minh Quân',
      customerEmail: 'quan@chuoi.vn',
      customerPhone: '0909982345',
      bankBin: '970415',
      bankAccountNo: '0909982345',
      bankAccountName: 'CONG TY TNHH TU VAN NANG TAM BAN LE',
    });

    expect(created.orderCode).toMatch(/^NTBL\d{6}[A-Z0-9]{4}$/);
    expect(created.amountVnd).toBe(12900000);
    expect(created.paymentStatus).toBe('pending');
    expect(created.qrUrl).toContain('amount=12900000');
    expect(created.qrUrl).toContain(`addInfo=${created.orderCode}`);
  });

  it('xử lý webhook SePay đúng hạn mức, thông báo OrderRoomDO và đảm bảo idempotency', async () => {
    const { orderRepo, courseLookup, notifier } = createMockRepos();
    const eventBus = new EventBus();
    const paidListener = vi.fn();
    eventBus.subscribe('order.paid', paidListener);

    const createUseCase = new CreateVietQROrderUseCase(
      orderRepo,
      courseLookup,
      { verify: async () => true },
      new FunnelTracker()
    );
    const created = await createUseCase.execute({
      courseId: 'course-combo-vip',
      customerName: 'Lê Thảo',
      customerEmail: 'thao@chuoi.vn',
      customerPhone: '0909123456',
      bankBin: '970415',
      bankAccountNo: '0909982345',
      bankAccountName: 'NTBL',
    });

    const webhookUseCase = new HandleSePayWebhookUseCase(
      orderRepo,
      notifier,
      eventBus,
      new FunnelTracker(),
      'secret-sepay-key'
    );

    const first = await webhookUseCase.execute({
      authHeader: 'Apikey secret-sepay-key',
      rawPayload: '{}',
      payload: {
        id: 'txn-9991',
        gateway: 'VietinBank',
        content: `Thanh toan ${created.orderCode}`,
        transferType: 'in',
        transferAmount: 12900000,
      },
    });

    expect(first.status).toBe('processed');
    expect(notifier.notifyPaid).toHaveBeenCalledTimes(1);
    expect(notifier.notifyPaid).toHaveBeenCalledWith(created.orderCode, {
      event: 'ORDER_PAID',
      orderCode: created.orderCode,
      redirectUrl: `/cam-on-dang-ky?code=${created.orderCode}`,
    });
    expect(paidListener).toHaveBeenCalledTimes(1);

    // Gửi lặp cùng txn-9991 -> duplicate, không kích hoạt lại
    const second = await webhookUseCase.execute({
      authHeader: 'Apikey secret-sepay-key',
      rawPayload: '{}',
      payload: {
        id: 'txn-9991',
        gateway: 'VietinBank',
        content: `Thanh toan ${created.orderCode}`,
        transferType: 'in',
        transferAmount: 12900000,
      },
    });
    expect(second.status).toBe('duplicate');
    expect(notifier.notifyPaid).toHaveBeenCalledTimes(1);
  });

  it('từ chối giao dịch chuyển khoản thiếu tiền so với học phí đơn hàng', async () => {
    const { orderRepo, courseLookup, notifier } = createMockRepos();
    const createUseCase = new CreateVietQROrderUseCase(
      orderRepo,
      courseLookup,
      { verify: async () => true },
      new FunnelTracker()
    );
    const created = await createUseCase.execute({
      courseId: 'course-combo-vip',
      customerName: 'Hoàng Nam',
      customerEmail: 'nam@chuoi.vn',
      customerPhone: '0909111222',
      bankBin: '970415',
      bankAccountNo: '0909982345',
      bankAccountName: 'NTBL',
    });

    const webhookUseCase = new HandleSePayWebhookUseCase(
      orderRepo,
      notifier,
      new EventBus(),
      new FunnelTracker()
    );

    await expect(
      webhookUseCase.execute({
        rawPayload: '{}',
        payload: {
          id: 'txn-underpaid',
          gateway: 'VietinBank',
          content: created.orderCode,
          transferType: 'in',
          transferAmount: 5000000,
        },
      })
    ).rejects.toThrow(ConflictError);

    expect(notifier.notifyPaid).not.toHaveBeenCalled();
  });
});
