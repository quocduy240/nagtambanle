import { RateLimitError, UnauthorizedError, ValidationError } from '../../../shared/errors/app-error';
import {
  generateSixDigitOtp,
  normalizeEmail,
  sha256Hex,
  type AuthUser,
} from '../domain/auth.entity';
import type {
  AuthRepository,
  NotificationDispatcher,
  OtpStore,
  RateLimiter,
  TokenService,
  TurnstileVerifier,
} from './ports';

export class RequestEmailOtpUseCase {
  constructor(
    private readonly otpStore: OtpStore,
    private readonly rateLimiter: RateLimiter,
    private readonly dispatcher: NotificationDispatcher,
    private readonly turnstile: TurnstileVerifier
  ) {}

  async execute(input: {
    email: string;
    turnstileToken?: string;
    clientIp?: string;
  }): Promise<{ ok: true; expiresMinutes: number }> {
    const isHuman = await this.turnstile.verify(input.turnstileToken, input.clientIp);
    if (!isHuman) {
      throw new ValidationError('Xác thực bảo mật Turnstile không thành công, vui lòng thử lại');
    }

    const email = normalizeEmail(input.email);
    const ipKey = `otp:ip:${input.clientIp ?? 'unknown'}`;
    const emailKey = `otp:email:${email}`;

    const ipAllowed = await this.rateLimiter.checkLimit(ipKey, 10, 300);
    const emailAllowed = await this.rateLimiter.checkLimit(emailKey, 3, 300);
    if (!ipAllowed || !emailAllowed) {
      throw new RateLimitError('Bạn đã yêu cầu mã OTP quá nhiều lần. Vui lòng thử lại sau 5 phút.');
    }

    const otpCode = generateSixDigitOtp();
    const otpHash = await sha256Hex(`${email}:${otpCode}`);
    await this.otpStore.saveOtp(email, otpHash, 300);

    await this.dispatcher.dispatch({
      type: 'SEND_OTP_EMAIL',
      email,
      otpCode,
      expiresMinutes: 5,
    });

    return { ok: true, expiresMinutes: 5 };
  }
}

export class VerifyEmailOtpUseCase {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly otpStore: OtpStore,
    private readonly tokenService: TokenService
  ) {}

  async execute(input: {
    email: string;
    otpCode: string;
  }): Promise<{ user: AuthUser; accessToken: string }> {
    const email = normalizeEmail(input.email);
    const otpHash = await sha256Hex(`${email}:${input.otpCode.trim()}`);
    const check = await this.otpStore.verifyAndConsumeOtp(email, otpHash);

    if (!check.ok) {
      if (check.reason === 'locked') {
        throw new RateLimitError('Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới sau 5 phút.');
      }
      if (check.reason === 'expired') {
        throw new UnauthorizedError('Mã OTP đã hết hạn hoặc chưa được yêu cầu.');
      }
      throw new UnauthorizedError('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
    }

    const user = await this.authRepo.upsertStudentByEmail({ email });
    const accessToken = await this.tokenService.signAccessToken(user);

    return { user, accessToken };
  }
}

export class GoogleOAuthCallbackUseCase {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute(input: { email: string; fullName: string }): Promise<{ user: AuthUser; accessToken: string }> {
    const email = normalizeEmail(input.email);
    const user = await this.authRepo.upsertStudentByEmail({
      email,
      fullName: input.fullName,
    });
    const accessToken = await this.tokenService.signAccessToken(user);
    return { user, accessToken };
  }
}
