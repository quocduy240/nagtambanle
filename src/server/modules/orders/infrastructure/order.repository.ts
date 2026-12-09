import { INITIAL_COURSES } from '../../../../shared/constants/company';
import type { OrderCourseLookup, OrderRepository } from '../application/order.use-cases';
import type { OrderEntity } from '../domain/order.entity';

const memoryOrders = new Map<string, OrderEntity>();

export class InMemoryOrderRepository implements OrderRepository, OrderCourseLookup {
  async findCourseForOrder(
    courseId: string
  ): Promise<{ id: string; title: string; priceVnd: number } | null> {
    const found = INITIAL_COURSES.find((c) => c.id === courseId || c.slug === courseId);
    if (!found) {
      return null;
    }
    return { id: found.id, title: found.title, priceVnd: found.priceVnd };
  }

  async create(order: OrderEntity): Promise<OrderEntity> {
    memoryOrders.set(order.orderCode, order);
    return order;
  }

  async findByOrderCode(orderCode: string): Promise<OrderEntity | null> {
    return memoryOrders.get(orderCode) ?? null;
  }

  async markPaid(orderCode: string): Promise<OrderEntity | null> {
    const existing = memoryOrders.get(orderCode);
    if (!existing) {
      return null;
    }
    const updated: OrderEntity = {
      ...existing,
      paymentStatus: 'paid',
    };
    memoryOrders.set(orderCode, updated);
    return updated;
  }
}
