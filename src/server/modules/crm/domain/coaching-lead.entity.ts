import type { CoachingLeadStatus, StoreCountRange } from '../../../../shared/constants/company';

export interface CoachingLeadEntity {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  storeCountRange: StoreCountRange;
  painPoint: string;
  priorityTier: 'enterprise' | 'growth' | 'starter';
  status: CoachingLeadStatus;
  createdAt: string;
}

export function classifyLeadPriority(range: StoreCountRange): 'enterprise' | 'growth' | 'starter' {
  if (range === '20+' || range === '6-19') {
    return 'enterprise';
  }
  if (range === '3-5') {
    return 'growth';
  }
  return 'starter';
}
