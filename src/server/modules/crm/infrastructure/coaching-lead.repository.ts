import type { CoachingLeadRepository } from '../application/coaching-lead.use-case';
import type { CoachingLeadEntity } from '../domain/coaching-lead.entity';

const memoryLeads: CoachingLeadEntity[] = [];

export class InMemoryCoachingLeadRepository implements CoachingLeadRepository {
  async save(lead: CoachingLeadEntity): Promise<CoachingLeadEntity> {
    memoryLeads.unshift(lead);
    return lead;
  }

  async listAll(): Promise<CoachingLeadEntity[]> {
    return [...memoryLeads];
  }
}
