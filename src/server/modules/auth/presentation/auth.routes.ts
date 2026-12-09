import { Hono } from 'hono';
import type { AppBindings, AppVariables } from '../../../shared/types/env';

export const authRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

authRoutes.get('/status', (c) => {
  return c.json({
    module: 'auth',
    ready: true,
    providers: ['otp_email_kv', 'google_oauth', 'jwt_jose'],
  });
});
