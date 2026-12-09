import { Hono } from 'hono';
import { FOUNDER_PROFILE } from '../../../../shared/constants/company';
import type { AppBindings, AppVariables } from '../../../shared/types/env';

export const cmsRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

cmsRoutes.get('/author', (c) => {
  return c.json({
    author: FOUNDER_PROFILE,
  });
});
