import type { CoachingLeadStatus, StoreCountRange } from '../../../../shared/constants/company';

export type LeadPipelineStatus = CoachingLeadStatus; // 'new' | 'contacted' | 'scheduled' | 'closed'

export interface LeadEntity {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  storeCountRange: StoreCountRange;
  painPoint: string;
  priorityTier: 'enterprise' | 'growth' | 'starter';
  status: LeadPipelineStatus;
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

export function isValidLeadStatusTransition(
  current: LeadPipelineStatus,
  next: LeadPipelineStatus
): boolean {
  const allowed: Record<LeadPipelineStatus, LeadPipelineStatus[]> = {
    new: ['new', 'contacted', 'scheduled', 'closed'],
    contacted: ['contacted', 'scheduled', 'closed'],
    scheduled: ['scheduled', 'closed'],
    closed: ['closed', 'scheduled'],
  };
  return allowed[current].includes(next);
}
