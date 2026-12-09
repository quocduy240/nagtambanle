import type { InMemoryEventBus } from '../../../shared/events/event-bus';
import { NotFoundError } from '../../../shared/errors/app-error';
import {
  buildVietQrUrl,
  calculateOrderExpirationIso,
  generateOrderCode,
  type OrderEntity,
} from '../domain/order.entity';

export interface OrderCourseLookup {
  findCourseForOrder(courseId: string): Promise<{ id: string; title: string; priceVnd: number } | null>;
}

export interface OrderRepository {
  create(order: OrderEntity): Promise<OrderEntity>;
  findByOrderCode(orderCode: string): Promise<OrderEntity | null>;
  markPaid(orderCode: string, paidAtIso: string): Promise<OrderEntity | null>;
}

export interface CreateOrderCommand {
  courseId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bankBin: string;
  bankAccountNo: string;
  bankAccountName: string;
}

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly courseLookup: OrderCourseLookup
  ) {}

  async execute(cmd: CreateOrderCommand): Promise<OrderEntity> {
    const course = await this.courseLookup.findCourseForOrder(cmd.courseId);
    if (!course) {
      throw new NotFoundError('Khóa học được chọn không tồn tại');
    }

    const now = new Date();
    const orderCode = generateOrderCode(now);
    const qrUrl = buildVietQrUrl({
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
      expiresAt: calculateOrderExpirationIso(now, 30),
      createdAt: now.toISOString(),
    };

    return this.orderRepo.create(entity);
  }
}

export class ConfirmOrderPaidUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly eventBus: InMemoryEventBus
  ) {}

  async execute(orderCode: string): Promise<OrderEntity | null> {
    const updated = await this.orderRepo.markPaid(orderCode, new Date().toISOString());
    if (!updated) {
      return null;
    }

    await this.eventBus.publish({
      type: 'order.paid',
      occurredAt: new Date().toISOString(),
      payload: {
        orderId: updated.id,
        orderCode: updated.orderCode,
        courseId: updated.courseId,
        customerEmail: updated.customerEmail,
        customerName: updated.customerName,
        customerPhone: updated.customerPhone,
        amountVnd: updated.amountVnd,
      },
    });

    return updated;
  }
}
