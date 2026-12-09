import { and, eq, lt } from 'drizzle-orm';
import { INITIAL_COURSES } from '../../../../shared/constants/company';
import type { VatInvoiceDto } from '../../../../shared/contracts/index';
import { createDb } from '../../../shared/db/client';
import { courses, orders, paymentWebhooks } from '../../../shared/db/schema';
import type { OrderCourseLookup, OrderRepository, OrderRoomNotifier } from '../application/order.use-cases';
import type { OrderEntity } from '../domain/order.entity';

const memoryOrders = new Map<string, OrderEntity>();
const memoryWebhookKeys = new Set<string>();

export class D1OrderRepository implements OrderRepository, OrderCourseLookup {
  constructor(private readonly d1: D1Database) {}

  async findCourseForOrder(
    courseId: string
  ): Promise<{ id: string; slug: string; title: string; priceVnd: number } | null> {
    const db = createDb(this.d1);
    const rows = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
    const found = rows[0];
    if (found) {
      return { id: found.id, slug: found.slug, title: found.title, priceVnd: found.priceVnd };
    }
    const seed = INITIAL_COURSES.find((c) => c.id === courseId || c.slug === courseId);
    return seed ? { id: seed.id, slug: seed.slug, title: seed.title, priceVnd: seed.priceVnd } : null;
  }

  async create(order: OrderEntity): Promise<OrderEntity> {
    const db = createDb(this.d1);
    await db.insert(orders).values({
      id: order.id,
      orderCode: order.orderCode,
      courseId: order.courseId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      amountVnd: order.amountVnd,
      paymentMethod: 'vietqr',
      paymentStatus: order.paymentStatus,
      qrUrl: order.qrUrl,
      vatInvoiceJson: order.vatInvoice ? JSON.stringify(order.vatInvoice) : null,
      expiresAt: order.expiresAt,
      createdAt: order.createdAt,
    });
    return order;
  }

  async findByOrderCode(orderCode: string): Promise<OrderEntity | null> {
    const db = createDb(this.d1);
    const rows = await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1);
    const row = rows[0];
    if (!row) return null;

    const course = await this.findCourseForOrder(row.courseId);
    return {
      id: row.id,
      orderCode: row.orderCode,
      courseId: row.courseId,
      courseTitle: course?.title ?? row.courseId,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      amountVnd: row.amountVnd,
      paymentStatus: row.paymentStatus,
      qrUrl: row.qrUrl ?? '',
      wsUrl: `/api/orders/${row.orderCode}/ws`,
      vatInvoice: row.vatInvoiceJson ? (JSON.parse(row.vatInvoiceJson) as VatInvoiceDto) : null,
      paidAt: row.paidAt ?? null,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt,
    };
  }

  async listAll(): Promise<OrderEntity[]> {
    const db = createDb(this.d1);
    const rows = await db.select().from(orders);
    return rows.map((row) => ({
      id: row.id,
      orderCode: row.orderCode,
      courseId: row.courseId,
      courseTitle: INITIAL_COURSES.find((c) => c.id === row.courseId)?.title ?? row.courseId,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      amountVnd: row.amountVnd,
      paymentStatus: row.paymentStatus,
      qrUrl: row.qrUrl ?? '',
      wsUrl: `/api/orders/${row.orderCode}/ws`,
      vatInvoice: row.vatInvoiceJson ? (JSON.parse(row.vatInvoiceJson) as VatInvoiceDto) : null,
      paidAt: row.paidAt ?? null,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt,
    }));
  }

  async recordWebhookIfNew(input: {
    provider: string;
    bankTxnId: string;
    orderId: string | null;
    amountVnd: number;
    transferContent: string;
    rawPayload: string;
  }): Promise<boolean> {
    const db = createDb(this.d1);
    const inserted = await db
      .insert(paymentWebhooks)
      .values({
        id: crypto.randomUUID(),
        orderId: input.orderId,
        provider: input.provider,
        bankTxnId: input.bankTxnId,
        amountVnd: input.amountVnd,
        transferContent: input.transferContent,
        rawPayload: input.rawPayload,
      })
      .onConflictDoNothing()
      .returning({ id: paymentWebhooks.id });

    return inserted.length > 0;
  }

  async markPaidIfPending(orderCode: string, paidAtIso: string): Promise<OrderEntity | null> {
    const db = createDb(this.d1);
    const updated = await db
      .update(orders)
      .set({ paymentStatus: 'paid', paidAt: paidAtIso })
      .where(and(eq(orders.orderCode, orderCode), eq(orders.paymentStatus, 'pending')))
      .returning({ orderCode: orders.orderCode });

    if (updated.length === 0) {
      return null;
    }
    return this.findByOrderCode(orderCode);
  }

  async expirePendingOrders(nowIso: string): Promise<number> {
    const db = createDb(this.d1);
    const expired = await db
      .update(orders)
      .set({ paymentStatus: 'expired' })
      .where(and(eq(orders.paymentStatus, 'pending'), lt(orders.expiresAt, nowIso)))
      .returning({ id: orders.id });
    return expired.length;
  }
}

export class InMemoryOrderRepository implements OrderRepository, OrderCourseLookup {
  async findCourseForOrder(
    courseId: string
  ): Promise<{ id: string; slug: string; title: string; priceVnd: number } | null> {
    const found = INITIAL_COURSES.find((c) => c.id === courseId || c.slug === courseId);
    if (!found) return null;
    return { id: found.id, slug: found.slug, title: found.title, priceVnd: found.priceVnd };
  }

  async create(order: OrderEntity): Promise<OrderEntity> {
    memoryOrders.set(order.orderCode, order);
    return order;
  }

  async findByOrderCode(orderCode: string): Promise<OrderEntity | null> {
    return memoryOrders.get(orderCode) ?? null;
  }

  async listAll(): Promise<OrderEntity[]> {
    return Array.from(memoryOrders.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async recordWebhookIfNew(input: { provider: string; bankTxnId: string }): Promise<boolean> {
    const key = `${input.provider}:${input.bankTxnId}`;
    if (memoryWebhookKeys.has(key)) return false;
    memoryWebhookKeys.add(key);
    return true;
  }

  async markPaidIfPending(orderCode: string, paidAtIso: string): Promise<OrderEntity | null> {
    const existing = memoryOrders.get(orderCode);
    if (!existing || existing.paymentStatus !== 'pending') {
      return null;
    }
    const updated: OrderEntity = {
      ...existing,
      paymentStatus: 'paid',
      paidAt: paidAtIso,
    };
    memoryOrders.set(orderCode, updated);
    return updated;
  }

  async expirePendingOrders(nowIso: string): Promise<number> {
    let count = 0;
    for (const [code, order] of memoryOrders.entries()) {
      if (order.paymentStatus === 'pending' && order.expiresAt < nowIso) {
        memoryOrders.set(code, { ...order, paymentStatus: 'expired' });
        count += 1;
      }
    }
    return count;
  }
}

export class DurableObjectOrderRoomNotifier implements OrderRoomNotifier {
  constructor(private readonly namespace?: DurableObjectNamespace) {}

  async notifyPaid(
    orderCode: string,
    payload: { event: 'ORDER_PAID'; orderCode: string; redirectUrl: string }
  ): Promise<void> {
    if (!this.namespace) return;
    const id = this.namespace.idFromName(orderCode);
    const stub = this.namespace.get(id);
    await stub.fetch('https://order-room/notify-paid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }
}
