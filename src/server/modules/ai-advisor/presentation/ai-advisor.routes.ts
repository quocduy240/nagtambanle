import { Hono } from 'hono';
import type { AppBindings, AppVariables } from '../../../shared/types/env';

export const aiAdvisorRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

aiAdvisorRoutes.get('/status', (c) => {
  return c.json({
    module: 'ai-advisor',
    ready: true,
    ragIndexBound: Boolean(c.env.RETAIL_KNOWLEDGE_INDEX),
  });
});
