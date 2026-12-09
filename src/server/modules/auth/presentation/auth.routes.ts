import { Hono } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import { AuthContracts } from '../../../../shared/contracts/index';
import { UnauthorizedError, ValidationError } from '../../../shared/errors/app-error';
import {
  extractBearerOrCookieToken,
  requireAuth,
  SESSION_COOKIE_NAME,
  verifyAdminToken,
} from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import {
  GoogleOAuthCallbackUseCase,
  RequestEmailOtpUseCase,
  VerifyEmailOtpUseCase,
} from '../application/use-cases';
import { D1AuthRepository, InMemoryAuthRepository } from '../infrastructure/d1-auth.repository';
import { JoseTokenService } from '../infrastructure/jose-token.service';
import { KvOtpStore, KvRateLimiter } from '../infrastructure/kv-otp.store';
import { QueueNotificationDispatcher } from '../infrastructure/queue-notification.dispatcher';
import { CloudflareTurnstileVerifier } from '../infrastructure/turnstile.verifier';

export const authRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const oauthStateFallback = new Map<string, number>();

function resolveAuthRepo(env: AppBindings) {
  return env.DB ? new D1AuthRepository(env.DB) : new InMemoryAuthRepository();
}

function setSessionCookie(c: Parameters<typeof setCookie>[0], token: string) {
  const isHttps = c.req.url.startsWith('https://');
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: 604800,
  });
}

authRoutes.get('/status', (c) => {
  return c.json({
    module: 'auth',
    ready: true,
    providers: ['otp_email_kv', 'google_oauth', 'jwt_jose', 'turnstile', 'admin_token'],
  });
});

authRoutes.post('/verify', (c) => {
  if (!verifyAdminToken(c.req.raw, c.env)) {
    return c.json(
      {
        success: false,
        error: 'Sai Admin Token',
        message: 'Mã Admin Token không chính xác hoặc biến môi trường ADMIN_TOKEN chưa được cấu hình.',
      },
      401
    );
  }
  return c.json({
    success: true,
    user: {
      id: 'admin-token',
      email: 'donghanh@nangtambanle.com',
      fullName: 'Quản trị viên (Admin Token)',
      role: 'admin',
    },
  });
});

authRoutes.post('/otp/request', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AuthContracts.RequestOtpSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Email không hợp lệ', parsed.error.flatten());
  }

  const clientIp = c.req.header('CF-Connecting-IP') ?? c.req.header('x-forwarded-for') ?? '127.0.0.1';
  const useCase = new RequestEmailOtpUseCase(
    new KvOtpStore(c.env.CACHE_KV),
    new KvRateLimiter(c.env.CACHE_KV),
    new QueueNotificationDispatcher(c.env.NOTIFICATION_QUEUE, c.env),
    new CloudflareTurnstileVerifier(c.env.TURNSTILE_SECRET_KEY)
  );

  const result = await useCase.execute({
    email: parsed.data.email,
    turnstileToken: parsed.data.turnstileToken,
    clientIp,
  });

  return c.json({
    ...result,
    message: 'Mã OTP 6 số đã được gửi tới email của bạn (hiệu lực 5 phút).',
  });
});

authRoutes.post('/otp/verify', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AuthContracts.VerifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Mã OTP không đúng định dạng 6 chữ số', parsed.error.flatten());
  }

  const useCase = new VerifyEmailOtpUseCase(
    resolveAuthRepo(c.env),
    new KvOtpStore(c.env.CACHE_KV),
    new JoseTokenService(c.env.JWT_SECRET)
  );

  const { user, accessToken } = await useCase.execute(parsed.data);
  setSessionCookie(c, accessToken);

  return c.json({
    ok: true,
    user,
    accessToken,
  });
});

authRoutes.get('/google', async (c) => {
  const clientId = c.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new ValidationError('Google OAuth chưa được cấu hình GOOGLE_CLIENT_ID trên môi trường này');
  }

  const state = crypto.randomUUID();
  if (c.env.CACHE_KV) {
    await c.env.CACHE_KV.put(`oauth_state:${state}`, '1', { expirationTtl: 300 });
  } else {
    oauthStateFallback.set(state, Date.now() + 300_000);
  }

  const redirectUri = `${c.env.APP_URL ?? new URL(c.req.url).origin}/api/auth/google/callback`;
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);

  return c.redirect(authUrl.toString());
});

authRoutes.get('/google/callback', async (c) => {
  const code = c.req.query('code');
  const state = c.req.query('state');
  if (!code || !state) {
    throw new UnauthorizedError('Thiếu thông tin xác thực Google OAuth');
  }

  let validState = false;
  if (c.env.CACHE_KV) {
    const stored = await c.env.CACHE_KV.get(`oauth_state:${state}`);
    if (stored) {
      await c.env.CACHE_KV.delete(`oauth_state:${state}`);
      validState = true;
    }
  } else {
    const expiresAt = oauthStateFallback.get(state);
    if (expiresAt && expiresAt > Date.now()) {
      oauthStateFallback.delete(state);
      validState = true;
    }
  }

  if (!validState) {
    throw new UnauthorizedError('Phiên xác thực OAuth đã hết hạn hoặc không hợp lệ');
  }

  const redirectUri = `${c.env.APP_URL ?? new URL(c.req.url).origin}/api/auth/google/callback`;
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: c.env.GOOGLE_CLIENT_ID ?? '',
      client_secret: c.env.GOOGLE_CLIENT_SECRET ?? '',
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenResponse.ok) {
    throw new UnauthorizedError('Không thể đổi mã xác thực Google OAuth');
  }

  const tokens = (await tokenResponse.json()) as { access_token?: string };
  const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token ?? ''}` },
  });

  if (!profileResponse.ok) {
    throw new UnauthorizedError('Không thể lấy thông tin tài khoản Google');
  }

  const profile = (await profileResponse.json()) as { email?: string; name?: string };
  if (!profile.email) {
    throw new UnauthorizedError('Tài khoản Google không cung cấp địa chỉ email');
  }

  const useCase = new GoogleOAuthCallbackUseCase(
    resolveAuthRepo(c.env),
    new JoseTokenService(c.env.JWT_SECRET)
  );
  const { accessToken } = await useCase.execute({
    email: profile.email,
    fullName: profile.name ?? profile.email.split('@')[0] ?? 'Học viên',
  });

  setSessionCookie(c, accessToken);
  return c.redirect('/community');
});

authRoutes.get('/session', async (c) => {
  if (verifyAdminToken(c.req.raw, c.env)) {
    return c.json({
      ok: true,
      authenticated: true,
      user: {
        id: 'admin-token',
        email: 'donghanh@nangtambanle.com',
        fullName: 'Quản trị viên (Admin Token)',
        role: 'admin',
      },
    });
  }

  const token = extractBearerOrCookieToken(c);
  if (!token) {
    return c.json({ ok: true, authenticated: false, user: null });
  }
  const verified = await new JoseTokenService(c.env.JWT_SECRET).verifyAccessToken(token);
  if (!verified) {
    return c.json({ ok: true, authenticated: false, user: null });
  }
  const repo = resolveAuthRepo(c.env);
  const user = (await repo.findUserById(verified.id)) ?? verified;
  return c.json({ ok: true, authenticated: true, user });
});

authRoutes.get('/me', requireAuth, async (c) => {
  const userId = c.get('userId');
  const repo = resolveAuthRepo(c.env);
  const user = userId ? await repo.findUserById(userId) : null;

  return c.json({
    ok: true,
    user: user ?? {
      id: c.get('userId'),
      email: c.get('userEmail'),
      fullName: c.get('userName') ?? 'Học viên',
      role: c.get('userRole') ?? 'student',
    },
  });
});

authRoutes.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' });
  return c.json({ ok: true });
});
