import { describe, expect, it, vi } from 'vitest';
import {
  RequestEmailOtpUseCase,
  VerifyEmailOtpUseCase,
} from '../../src/server/modules/auth/application/use-cases';
import { KvOtpStore, KvRateLimiter } from '../../src/server/modules/auth/infrastructure/kv-otp.store';
import type { AuthRepository, NotificationDispatcher, TokenService } from '../../src/server/modules/auth/application/ports';
import { RateLimitError, UnauthorizedError } from '../../src/server/shared/errors/app-error';
import { verifyAdminToken } from '../../src/server/shared/middleware/auth';

describe('Auth Zero-Trust OTP UseCases', () => {
  it('sinh OTP 6 chữ số, xác thực thành công và từ chối dùng lại cùng mã OTP', async () => {
    const otpStore = new KvOtpStore();
    const rateLimiter = new KvRateLimiter();
    let capturedOtp = '';

    const dispatcher: NotificationDispatcher = {
      dispatch: async (job) => {
        if (job.type === 'SEND_OTP_EMAIL') {
          capturedOtp = job.otpCode;
        }
      },
    };

    const authRepo: AuthRepository = {
      findUserByEmail: async () => null,
      findUserById: async () => null,
      upsertStudentByEmail: async ({ email }) => ({
        id: 'u-1',
        email,
        fullName: 'Học Viên',
        role: 'student',
      }),
    };

    const tokenService: TokenService = {
      signAccessToken: async () => 'jwt-token-test',
      verifyAccessToken: async () => null,
    };

    const requestUseCase = new RequestEmailOtpUseCase(
      otpStore,
      rateLimiter,
      dispatcher,
      { verify: async () => true }
    );

    await requestUseCase.execute({ email: 'test-otp@chuoi.vn', clientIp: '10.0.0.1' });
    expect(capturedOtp).toMatch(/^\d{6}$/);

    const verifyUseCase = new VerifyEmailOtpUseCase(authRepo, otpStore, tokenService);
    const verified = await verifyUseCase.execute({
      email: 'test-otp@chuoi.vn',
      otpCode: capturedOtp,
    });
    expect(verified.accessToken).toBe('jwt-token-test');

    // Replay OTP phải bị chặn
    await expect(
      verifyUseCase.execute({ email: 'test-otp@chuoi.vn', otpCode: capturedOtp })
    ).rejects.toThrow(UnauthorizedError);
  });

  it('khóa mã OTP sau 5 lần nhập sai liên tiếp', async () => {
    const otpStore = new KvOtpStore();
    const rateLimiter = new KvRateLimiter();
    const dispatcher: NotificationDispatcher = { dispatch: vi.fn(async () => {}) };
    const authRepo: AuthRepository = {
      findUserByEmail: async () => null,
      findUserById: async () => null,
      upsertStudentByEmail: async ({ email }) => ({
        id: 'u-lock',
        email,
        fullName: 'Locked User',
        role: 'student',
      }),
    };
    const tokenService: TokenService = {
      signAccessToken: async () => 'jwt',
      verifyAccessToken: async () => null,
    };

    await new RequestEmailOtpUseCase(otpStore, rateLimiter, dispatcher, {
      verify: async () => true,
    }).execute({ email: 'lock-test@chuoi.vn', clientIp: '10.0.0.2' });

    const verifyUseCase = new VerifyEmailOtpUseCase(authRepo, otpStore, tokenService);

    for (let i = 0; i < 4; i += 1) {
      await expect(
        verifyUseCase.execute({ email: 'lock-test@chuoi.vn', otpCode: '000000' })
      ).rejects.toThrow(UnauthorizedError);
    }

    // Lần sai thứ 5 -> RateLimitError (locked)
    await expect(
      verifyUseCase.execute({ email: 'lock-test@chuoi.vn', otpCode: '000000' })
    ).rejects.toThrow(RateLimitError);
  });

  it('áp dụng rate limiting khi cùng email yêu cầu OTP vượt quá 3 lần trong 5 phút', async () => {
    const otpStore = new KvOtpStore();
    const rateLimiter = new KvRateLimiter();
    const requestUseCase = new RequestEmailOtpUseCase(
      otpStore,
      rateLimiter,
      { dispatch: async () => {} },
      { verify: async () => true }
    );

    const email = 'ratelimit@chuoi.vn';
    await requestUseCase.execute({ email, clientIp: '10.0.0.3' });
    await requestUseCase.execute({ email, clientIp: '10.0.0.3' });
    await requestUseCase.execute({ email, clientIp: '10.0.0.3' });

    await expect(requestUseCase.execute({ email, clientIp: '10.0.0.3' })).rejects.toThrow(
      RateLimitError
    );
  });

  it('kiểm tra Bearer ADMIN_TOKEN với so sánh hằng thời gian', () => {
    const reqValid = new Request('http://localhost/api/auth/verify', {
      method: 'POST',
      headers: { Authorization: 'Bearer super-secret-admin-2026' },
    });
    const reqWrong = new Request('http://localhost/api/auth/verify', {
      method: 'POST',
      headers: { Authorization: 'Bearer super-secret-admin-9999' },
    });

    expect(verifyAdminToken(reqValid, { ADMIN_TOKEN: 'super-secret-admin-2026' })).toBe(true);
    expect(verifyAdminToken(reqWrong, { ADMIN_TOKEN: 'super-secret-admin-2026' })).toBe(false);
    expect(verifyAdminToken(reqValid, {})).toBe(false);
  });
});
