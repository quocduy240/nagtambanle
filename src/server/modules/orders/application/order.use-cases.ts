import type { SePayWebhookPayloadDto, VatInvoiceDto } from '../../../../shared/contracts/index';
import type { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from '../../../shared/errors/app-error';
import type { EventBus } from '../../../shared/events/event-bus';
import type { TurnstileVerifier } from '../../auth/application/ports';
import {
  buildVietQRUrl,
  calculateOrderExpirationIso,
  extractOrderCodeFromTransfer,
  generateOrderCode,
  type OrderEntity,
} from '../domain/order.entity';

export interface OrderCourseLookup {
  findCourseForOrder(courseId: string): Promise<{ id: string; slug: string; title: string; priceVnd: number } | null>;
}

export interface OrderRepository {
  create(order: OrderEntity): Promise<OrderEntity>;
  findByOrderCode(orderCode: string): Promise<OrderEntity | null>;
  listAll(): Promise<OrderEntity[]>;
  recordWebhookIfNew(input: {
    provider: string;
    bankTxnId: string;
    orderId: string | null;
    amountVnd: number;
    transferContent: string;
    rawPayload: string;
  }): Promise<boolean>;
  markPaidIfPending(orderCode: string, paidAtIso: string): Promise<OrderEntity | null>;
  expirePendingOrders(nowIso: string): Promise<number>;
}

export interface OrderRoomNotifier {
  notifyPaid(orderCode: string, payload: { event: 'ORDER_PAID'; orderCode: string; redirectUrl: string }): Promise<void>;
}

export class CreateVietQROrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly courseLookup: OrderCourseLookup,
    private readonly turnstile: TurnstileVerifier,
    private readonly funnelTracker: FunnelTracker
  ) {}

  async execute(cmd: {
    courseId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    vatInvoice?: VatInvoiceDto;
    turnstileToken?: string;
    clientIp?: string;
    bankBin: string;
    bankAccountNo: string;
    bankAccountName: string;
  }): Promise<OrderEntity> {
    const isHuman = await this.turnstile.verify(cmd.turnstileToken, cmd.clientIp);
    if (!isHuman) {
      throw new ValidationError('Xác thực bảo mật không hợp lệ, vui lòng thử lại');
    }

    const course = await this.courseLookup.findCourseForOrder(cmd.courseId);
    if (!course) {
      throw new NotFoundError('Khóa học được chọn không tồn tại');
    }

    const now = new Date();
    const orderCode = generateOrderCode(now);
    const qrUrl = buildVietQRUrl({
      bankBin: cmd.bankBin,
      accountNo: cmd.bankAccountNo,
      accountName: cmd.bankAccountName,
      amountVnd: course.priceVnd,
      orderCode,
    });

    const entity: OrderEntity = {
      id: crypto.randomUUID(),
      orderCode,
      courseId: course.id,
      courseTitle: course.title,
      customerName: cmd.customerName,
      customerEmail: cmd.customerEmail,
      customerPhone: cmd.customerPhone,
      amountVnd: course.priceVnd,
      paymentStatus: 'pending',
      qrUrl,
      wsUrl: `/api/orders/${orderCode}/ws`,
      vatInvoice: cmd.vatInvoice ?? null,
      paidAt: null,
      expiresAt: calculateOrderExpirationIso(now, 30),
      createdAt: now.toISOString(),
    };

    const created = await this.orderRepo.create(entity);
    this.funnelTracker.track('generate_qr', course.slug, course.priceVnd, orderCode);
    return created;
  }
}

export class HandleSePayWebhookUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly orderRoomNotifier: OrderRoomNotifier,
    private readonly eventBus: EventBus,
    private readonly funnelTracker: FunnelTracker,
    private readonly expectedSecret?: string
  ) {}

  async execute(input: {
    authHeader?: string;
    payload: SePayWebhookPayloadDto;
    rawPayload: string;
  }): Promise<{ ok: boolean; status: 'processed' | 'duplicate' | 'ignored'; orderCode?: string }> {
    if (this.expectedSecret) {
      const expectedHeader = `Apikey ${this.expectedSecret}`;
      if (input.authHeader !== expectedHeader) {
        throw new UnauthorizedError('Webhook SePay không đúng khóa xác thực');
      }
    }

    if (input.payload.transferType !== 'in') {
      return { ok: true, status: 'ignored' };
    }

    const orderCode = extractOrderCodeFromTransfer(input.payload.content);
    if (!orderCode) {
      await this.orderRepo.recordWebhookIfNew({
        provider: 'sepay',
        bankTxnId: input.payload.id,
        orderId: null,
        amountVnd: input.payload.transferAmount,
        transferContent: input.payload.content,
        rawPayload: input.rawPayload,
      });
      return { ok: true, status: 'ignored' };
    }

    const order = await this.orderRepo.findByOrderCode(orderCode);
    if (!order) {
      return { ok: true, status: 'ignored', orderCode };
    }

    const isNewWebhook = await this.orderRepo.recordWebhookIfNew({
      provider: 'sepay',
      bankTxnId: input.payload.id,
      orderId: order.id,
      amountVnd: input.payload.transferAmount,
      transferContent: input.payload.content,
      rawPayload: input.rawPayload,
    });

    if (!isNewWebhook) {
      return { ok: true, status: 'duplicate', orderCode };
    }

    if (input.payload.transferAmount < order.amountVnd) {
      throw new ConflictError(
        `Số tiền chuyển khoản (${input.payload.transferAmount}đ) thấp hơn giá trị đơn hàng (${order.amountVnd}đ)`
      );
    }

    const paidAt = new Date().toISOString();
    const updatedOrder = await this.orderRepo.markPaidIfPending(orderCode, paidAt);
    if (!updatedOrder) {
      return { ok: true, status: 'duplicate', orderCode };
    }

    await this.orderRoomNotifier.notifyPaid(orderCode, {
      event: 'ORDER_PAID',
      orderCode,
      redirectUrl: `/cam-on-dang-ky?code=${orderCode}`,
    });

    this.funnelTracker.track('order_paid', updatedOrder.courseId, updatedOrder.amountVnd, orderCode);

    await this.eventBus.publish({
      type: 'order.paid',
      occurredAt: paidAt,
      payload: {
        orderId: updatedOrder.id,
        orderCode: updatedOrder.orderCode,
        courseId: updatedOrder.courseId,
        customerEmail: updatedOrder.customerEmail,
        customerName: updatedOrder.customerName,
        customerPhone: updatedOrder.customerPhone,
        amountVnd: updatedOrder.amountVnd,
      },
    });

    return { ok: true, status: 'processed', orderCode };
  }
}

export const CreateOrderUseCase = CreateVietQROrderUseCase;
