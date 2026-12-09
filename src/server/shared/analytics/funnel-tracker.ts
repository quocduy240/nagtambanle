export type FunnelEventType = 'view_course' | 'generate_qr' | 'order_paid' | 'ai_ask';

export interface FunnelEventRecord {
  eventType: FunnelEventType;
  targetSlug: string;
  valueVnd: number;
  metadata?: string;
  timestamp: string;
}

const localFunnelLog: FunnelEventRecord[] = [
  { eventType: 'view_course', targetSlug: 'combo-vip-10-tuan', valueVnd: 0, timestamp: new Date().toISOString() },
  { eventType: 'view_course', targetSlug: 'van-hanh-noi-bo', valueVnd: 0, timestamp: new Date().toISOString() },
  { eventType: 'generate_qr', targetSlug: 'combo-vip-10-tuan', valueVnd: 12900000, timestamp: new Date().toISOString() },
  { eventType: 'order_paid', targetSlug: 'combo-vip-10-tuan', valueVnd: 12900000, timestamp: new Date().toISOString() },
  { eventType: 'ai_ask', targetSlug: '3-5', valueVnd: 0, timestamp: new Date().toISOString() },
];

export class FunnelTracker {
  constructor(private readonly analyticsEngine?: AnalyticsEngineDataset) {}

  track(eventType: FunnelEventType, targetSlug: string, valueVnd = 0, metadata = ''): void {
    localFunnelLog.push({
      eventType,
      targetSlug,
      valueVnd,
      metadata,
      timestamp: new Date().toISOString(),
    });

    if (this.analyticsEngine) {
      this.analyticsEngine.writeDataPoint({
        blobs: [eventType, targetSlug, metadata],
        doubles: [valueVnd, 1],
        indexes: [eventType],
      });
    }
  }

  getLocalSummary(): {
    counts: Record<FunnelEventType, number>;
    totalRevenueVnd: number;
    recentEvents: FunnelEventRecord[];
  } {
    const counts: Record<FunnelEventType, number> = {
      view_course: 0,
      generate_qr: 0,
      order_paid: 0,
      ai_ask: 0,
    };
    let totalRevenueVnd = 0;

    for (const item of localFunnelLog) {
      counts[item.eventType] += 1;
      if (item.eventType === 'order_paid') {
        totalRevenueVnd += item.valueVnd;
      }
    }

    return {
      counts,
      totalRevenueVnd,
      recentEvents: [...localFunnelLog].slice(-12).reverse(),
    };
  }
}
