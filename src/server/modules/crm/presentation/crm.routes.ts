import { Hono } from 'hono';
import { CoachingLeadRequestSchema } from '../../../../shared/contracts/index';
import { ValidationError } from '../../../shared/errors/app-error';
import { InMemoryEventBus } from '../../../shared/events/event-bus';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { SubmitCoachingLeadUseCase } from '../application/coaching-lead.use-case';
import { InMemoryCoachingLeadRepository } from '../infrastructure/coaching-lead.repository';

export const crmRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const leadRepo = new InMemoryCoachingLeadRepository();
const crmEventBus = new InMemoryEventBus();

crmRoutes.post('/coaching-leads', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CoachingLeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Vui lòng kiểm tra lại thông tin tư vấn', parsed.error.flatten());
  }

  const useCase = new SubmitCoachingLeadUseCase(leadRepo, crmEventBus);
  const lead = await useCase.execute(parsed.data);

  return c.json(
    {
      item: lead,
      message: 'Đã ghi nhận yêu cầu tư vấn Coaching 1-1. Đội ngũ sẽ liên hệ qua Zalo/Điện thoại trong 24 giờ làm việc.',
    },
    201
  );
});

crmRoutes.get('/coaching-leads', async (c) => {
  const items = await leadRepo.listAll();
  return c.json({ items });
});
