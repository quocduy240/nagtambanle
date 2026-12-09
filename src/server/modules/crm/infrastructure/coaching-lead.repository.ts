import { desc, eq } from 'drizzle-orm';
import type { CoachingLeadStatus } from '../../../../shared/constants/company';
import { createDb } from '../../../shared/db/client';
import { coachingLeads } from '../../../shared/db/schema';
import type { CoachingLeadRepository } from '../application/use-cases';
import type { LeadEntity } from '../domain/lead.entity';

const memoryLeads: LeadEntity[] = [
  {
    id: 'lead-seed-1',
    fullName: 'Phạm Hoàng Nam',
    email: 'nam.pham@anphatretail.vn',
    phone: '0908112233',
    brandName: 'Chuỗi Tiện Lợi An Phát',
    storeCountRange: '6-19',
    painPoint: 'Đang có 8 cửa hàng nhưng tỷ lệ thất thoát hàng tươi sống cao và chưa có cơ chế lương 3P cho cửa hàng trưởng.',
    priorityTier: 'enterprise',
    status: 'contacted',
    createdAt: '2026-12-01T07:30:00.000Z',
  },
  {
    id: 'lead-seed-2',
    fullName: 'Nguyễn Thị Thảo Vy',
    email: 'vy@kafegarden.vn',
    phone: '0912334455',
    brandName: 'Kafe Garden',
    storeCountRange: '3-5',
    painPoint: 'Chuẩn bị mở điểm bán thứ 4 tại Quận 7, cần thẩm định mặt bằng và chuẩn hóa bộ SOP mở/đóng ca.',
    priorityTier: 'growth',
    status: 'new',
    createdAt: '2026-12-04T09:00:00.000Z',
  },
];

export class InMemoryCoachingLeadRepository implements CoachingLeadRepository {
  async save(lead: LeadEntity): Promise<LeadEntity> {
    memoryLeads.unshift(lead);
    return lead;
  }

  async listAll(): Promise<LeadEntity[]> {
    return [...memoryLeads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async updateStatus(id: string, status: CoachingLeadStatus): Promise<LeadEntity | null> {
    const idx = memoryLeads.findIndex((item) => item.id === id);
    if (idx < 0) return null;
    const updated: LeadEntity = { ...memoryLeads[idx], status };
    memoryLeads[idx] = updated;
    return updated;
  }
}

function rangeToStoreCount(range: LeadEntity['storeCountRange']): number {
  if (range === '20+') return 20;
  if (range === '6-19') return 19;
  if (range === '3-5') return 5;
  return 2;
}

function storeCountToRange(count: number | null): LeadEntity['storeCountRange'] {
  if ((count ?? 0) >= 20) return '20+';
  if ((count ?? 0) >= 6) return '6-19';
  if ((count ?? 0) >= 3) return '3-5';
  return '1-2';
}

export class D1CoachingLeadRepository implements CoachingLeadRepository {
  constructor(private readonly d1: D1Database) {}

  async save(lead: LeadEntity): Promise<LeadEntity> {
    const db = createDb(this.d1);
    await db.insert(coachingLeads).values({
      id: lead.id,
      fullName: lead.fullName,
      email: lead.email,
      phone: lead.phone,
      brandName: lead.brandName,
      storeCount: rangeToStoreCount(lead.storeCountRange),
      painPoint: lead.painPoint,
      status: lead.status,
      createdAt: lead.createdAt,
    });
    return lead;
  }

  async listAll(): Promise<LeadEntity[]> {
    const db = createDb(this.d1);
    const rows = await db
      .select()
      .from(coachingLeads)
      .orderBy(desc(coachingLeads.createdAt));

    return rows.map((row) => {
      const storeCountRange = storeCountToRange(row.storeCount);
      return {
        id: row.id,
        fullName: row.fullName,
        email: row.email,
        phone: row.phone,
        brandName: row.brandName ?? '',
        storeCountRange,
        painPoint: row.painPoint ?? '',
        priorityTier:
          storeCountRange === '20+' || storeCountRange === '6-19'
            ? 'enterprise'
            : storeCountRange === '3-5'
            ? 'growth'
            : 'starter',
        status: row.status,
        createdAt: row.createdAt,
      };
    });
  }

  async updateStatus(id: string, status: CoachingLeadStatus): Promise<LeadEntity | null> {
    const db = createDb(this.d1);
    await db.update(coachingLeads).set({ status }).where(eq(coachingLeads.id, id));
    const all = await this.listAll();
    return all.find((item) => item.id === id) ?? null;
  }
}
