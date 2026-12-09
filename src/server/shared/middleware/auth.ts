import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { JoseTokenService } from '../../modules/auth/infrastructure/jose-token.service';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error';
import type { AppBindings, AppVariables } from '../types/env';

export const SESSION_COOKIE_NAME = 'ntbl_session';

export function extractBearerOrCookieToken(c: Parameters<MiddlewareHandler>[0]): string | null {
  const authHeader = c.req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = getCookie(c, SESSION_COOKIE_NAME);
  return cookieToken ?? null;
}

export function verifyAdminToken(request: Request, env: AppBindings): boolean {
  const expected = env.ADMIN_TOKEN;
  if (!expected) return false;
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;

  const token = authHeader.slice(7).trim();
  if (token.length !== expected.length) return false;

  let mismatch = 0;
  for (let i = 0; i < token.length; i++) {
    mismatch |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}

export const requireAuth: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  if (verifyAdminToken(c.req.raw, c.env)) {
    c.set('userId', 'admin-token');
    c.set('userEmail', 'donghanh@nangtambanle.com');
    c.set('userRole', 'admin');
    c.set('userName', 'Quản trị viên (Admin Token)');
    await next();
    return;
  }

  const token = extractBearerOrCookieToken(c);
  if (!token) {
    throw new UnauthorizedError('Vui lòng đăng nhập để tiếp tục');
  }

  const tokenService = new JoseTokenService(c.env.JWT_SECRET);
  const user = await tokenService.verifyAccessToken(token);
  if (!user) {
    throw new UnauthorizedError('Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
  }

  c.set('userId', user.id);
  c.set('userEmail', user.email);
  c.set('userRole', user.role);
  c.set('userName', user.fullName);

  await next();
};

export function requireRole(
  ...allowedRoles: Array<'admin' | 'instructor' | 'student'>
): MiddlewareHandler<{ Bindings: AppBindings; Variables: AppVariables }> {
  return async (c, next) => {
    const role = c.get('userRole');
    if (!role || !allowedRoles.includes(role)) {
      throw new ForbiddenError('Bạn không có quyền truy cập khu vực này');
    }
    await next();
  };
}
