import type { StoreCountRange } from '../../../../shared/constants/company';
import type { InMemoryEventBus } from '../../../shared/events/event-bus';
import { classifyLeadPriority, type CoachingLeadEntity } from '../domain/coaching-lead.entity';

export interface CoachingLeadRepository {
  save(lead: CoachingLeadEntity): Promise<CoachingLeadEntity>;
  listAll(): Promise<CoachingLeadEntity[]>;
}

export interface SubmitCoachingLeadCommand {
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  storeCountRange: StoreCountRange;
  painPoint: string;
}

export class SubmitCoachingLeadUseCase {
  constructor(
    private readonly repo: CoachingLeadRepository,
    private readonly eventBus: InMemoryEventBus
  ) {}

  async execute(cmd: SubmitCoachingLeadCommand): Promise<CoachingLeadEntity> {
    const entity: CoachingLeadEntity = {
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

    await this.eventBus.publish({
      type: 'crm.coaching_lead_created',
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
