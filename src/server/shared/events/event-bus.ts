export interface DomainEvent<TType extends string = string, TPayload = unknown> {
  type: TType;
  occurredAt: string;
  payload: TPayload;
}

export type OrderPaidEvent = DomainEvent<
  'order.paid',
  {
    orderId: string;
    orderCode: string;
    courseId: string;
    customerEmail: string;
    customerName: string;
    customerPhone: string;
    amountVnd: number;
  }
>;

export type CoachingLeadCreatedEvent = DomainEvent<
  'crm.coaching_lead_created',
  {
    leadId: string;
    fullName: string;
    brandName: string;
    storeCountRange: string;
  }
>;

export type AppDomainEvent = OrderPaidEvent | CoachingLeadCreatedEvent;
export type EventHandler<TEvent extends DomainEvent = AppDomainEvent> = (
  event: TEvent
) => Promise<void> | void;

export class InMemoryEventBus {
  private readonly handlers = new Map<string, EventHandler<DomainEvent>[]>();

  subscribe<TEvent extends DomainEvent>(eventType: TEvent['type'], handler: EventHandler<TEvent>): () => void {
    const existing = this.handlers.get(eventType) ?? [];
    const wrapped = handler as EventHandler<DomainEvent>;
    this.handlers.set(eventType, [...existing, wrapped]);

    return () => {
      const current = this.handlers.get(eventType) ?? [];
      this.handlers.set(
        eventType,
        current.filter((item) => item !== wrapped)
      );
    };
  }

  async publish<TEvent extends DomainEvent>(event: TEvent): Promise<void> {
    const registered = this.handlers.get(event.type) ?? [];
    for (const handler of registered) {
      await handler(event);
    }
  }
}
