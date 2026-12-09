import { Hono } from 'hono';
import type { AppBindings, AppVariables } from '../../../shared/types/env';

export const communityRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

communityRoutes.get('/status', (c) => {
  return c.json({
    module: 'community',
    ready: true,
  });
});
