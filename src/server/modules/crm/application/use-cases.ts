import type { CoachingLeadStatus, StoreCountRange } from '../../../../shared/constants/company';
import type { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import type { EventBus } from '../../../shared/events/event-bus';
import type { NotificationDispatcher, TurnstileVerifier } from '../../auth/application/ports';
import type { OrderRepository, OrderRoomNotifier } from '../../orders/application/order.use-cases';
import type { OrderEntity } from '../../orders/domain/order.entity';
import { classifyLeadPriority, type LeadEntity } from '../domain/lead.entity';

export interface CoachingLeadRepository {
  save(lead: LeadEntity): Promise<LeadEntity>;
  listAll(): Promise<LeadEntity[]>;
  updateStatus(id: string, status: CoachingLeadStatus): Promise<LeadEntity | null>;
}

export interface SubmitCoachingLeadCommand {
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  storeCountRange: StoreCountRange;
  painPoint: string;
  turnstileToken?: string;
  clientIp?: string;
}

export class SubmitCoachingLeadUseCase {
  constructor(
    private readonly repo: CoachingLeadRepository,
    private readonly turnstile: TurnstileVerifier,
    private readonly notifications: NotificationDispatcher,
    private readonly eventBus: EventBus
  ) {}

  async execute(cmd: SubmitCoachingLeadCommand): Promise<LeadEntity> {
    const isHuman = await this.turnstile.verify(cmd.turnstileToken, cmd.clientIp);
    if (!isHuman) {
      throw new ValidationError('Xác thực bảo mật Turnstile không hợp lệ');
    }

    const entity: LeadEntity = {
      id: crypto.randomUUID(),
      fullName: cmd.fullName,
      email: cmd.email,
      phone: cmd.phone,
      brandName: cmd.brandName,
      storeCountRange: cmd.storeCountRange,
      painPoint: cmd.painPoint,
      priorityTier: classifyLeadPriority(cmd.storeCountRange),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const saved = await this.repo.save(entity);

    await this.notifications.dispatch({
      type: 'SEND_TELEGRAM_ALERT',
      title: `Lead Coaching mới (${saved.storeCountRange} cửa hàng) — ${saved.brandName}`,
      details: `${saved.fullName} · ${saved.phone} · ${saved.email}\nBài toán: ${saved.painPoint}`,
    });

    await this.eventBus.publish({
      type: 'lead.created',
      occurredAt: saved.createdAt,
      payload: {
        leadId: saved.id,
        fullName: saved.fullName,
        brandName: saved.brandName,
        storeCountRange: saved.storeCountRange,
      },
    });

    return saved;
  }
}

export class UpdateCoachingLeadStatusUseCase {
  constructor(private readonly repo: CoachingLeadRepository) {}

  async execute(id: string, status: CoachingLeadStatus): Promise<LeadEntity> {
    const updated = await this.repo.updateStatus(id, status);
    if (!updated) {
      throw new NotFoundError('Không tìm thấy hồ sơ tư vấn Coaching');
    }
    return updated;
  }
}

export class AdminManualApproveOrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly orderRoomNotifier: OrderRoomNotifier,
    private readonly eventBus: EventBus,
    private readonly funnelTracker: FunnelTracker
  ) {}

  async execute(orderCode: string): Promise<OrderEntity> {
    const existing = await this.orderRepo.findByOrderCode(orderCode);
    if (!existing) {
      throw new NotFoundError('Không tìm thấy đơn hàng cần duyệt');
    }
    if (existing.paymentStatus !== 'pending') {
      throw new ConflictError('Chỉ có thể duyệt đơn hàng đang ở trạng thái chờ thanh toán');
    }

    const paidAt = new Date().toISOString();
    const updated = await this.orderRepo.markPaidIfPending(orderCode, paidAt);
    if (!updated) {
      throw new ConflictError('Đơn hàng đã được xử lý trước đó');
    }

    await this.orderRoomNotifier.notifyPaid(orderCode, {
      event: 'ORDER_PAID',
      orderCode,
      redirectUrl: `/cam-on-dang-ky?code=${orderCode}`,
    });

    this.funnelTracker.track('order_paid', updated.courseId, updated.amountVnd, `manual:${orderCode}`);

    await this.eventBus.publish({
      type: 'order.paid',
      occurredAt: paidAt,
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

export interface FunnelAnalyticsSummary {
  days: 7 | 30;
  source: 'cloudflare_analytics_engine' | 'local_buffer';
  counts: {
    view_course: number;
    generate_qr: number;
    order_paid: number;
    ai_ask: number;
  };
  qrToPaidRatePercent: number;
  totalRevenueVnd: number;
  recentEvents: Array<{
    eventType: string;
    targetSlug: string;
    valueVnd: number;
    timestamp: string;
  }>;
}

export class QueryFunnelAnalyticsUseCase {
  constructor(
    private readonly funnelTracker: FunnelTracker,
    private readonly cfAccountId?: string,
    private readonly cfApiToken?: string,
    private readonly datasetName = 'nangtambanle_funnel_v2'
  ) {}

  async execute(days: 7 | 30 = 7): Promise<FunnelAnalyticsSummary> {
    if (this.cfAccountId && this.cfApiToken) {
      try {
        const sql = `
          SELECT
            blob1 AS event_type,
            SUM(double2) AS total_events,
            SUM(double1) AS total_vnd
          FROM ${this.datasetName}
          WHERE timestamp > NOW() - INTERVAL '${days}' DAY
          GROUP BY blob1
        `;
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${this.cfAccountId}/analytics_engine/sql`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${this.cfApiToken}`,
              'Content-Type': 'text/plain',
            },
            body: sql,
          }
        );

        if (response.ok) {
          const payload = (await response.json()) as {
            data?: Array<{ event_type: string; total_events: number; total_vnd: number }>;
          };
          const counts = { view_course: 0, generate_qr: 0, order_paid: 0, ai_ask: 0 };
          let totalRevenueVnd = 0;

          for (const row of payload.data ?? []) {
            if (row.event_type in counts) {
              counts[row.event_type as keyof typeof counts] = Number(row.total_events || 0);
            }
            if (row.event_type === 'order_paid') {
              totalRevenueVnd = Number(row.total_vnd || 0);
            }
          }

          const qrToPaidRatePercent =
            counts.generate_qr > 0
              ? Math.round((counts.order_paid / counts.generate_qr) * 1000) / 10
              : 0;

          return {
            days,
            source: 'cloudflare_analytics_engine',
            counts,
            qrToPaidRatePercent,
            totalRevenueVnd,
            recentEvents: this.funnelTracker.getLocalSummary().recentEvents,
          };
        }
      } catch {
        // Fall through cleanly to local buffer summary when Analytics Engine SQL API is unavailable
      }
    }

    const summary = this.funnelTracker.getLocalSummary();
    const qrToPaidRatePercent =
      summary.counts.generate_qr > 0
        ? Math.round((summary.counts.order_paid / summary.counts.generate_qr) * 1000) / 10
        : 0;

    return {
      days,
      source: 'local_buffer',
      counts: summary.counts,
      qrToPaidRatePercent,
      totalRevenueVnd: summary.totalRevenueVnd,
      recentEvents: summary.recentEvents,
    };
  }
}
