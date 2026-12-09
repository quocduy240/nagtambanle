import type { NotificationQueueMessage } from '../../../shared/queue/notification.types';
import type { AuthUser } from '../domain/auth.entity';

export interface AuthRepository {
  findUserByEmail(email: string): Promise<AuthUser | null>;
  upsertStudentByEmail(input: { email: string; fullName?: string; phone?: string }): Promise<AuthUser>;
  findUserById(id: string): Promise<AuthUser | null>;
}

export interface OtpStore {
  saveOtp(email: string, otpHash: string, ttlSeconds: number): Promise<void>;
  verifyAndConsumeOtp(
    email: string,
    otpHash: string
  ): Promise<{ ok: boolean; reason?: 'expired' | 'invalid' | 'locked'; remainingAttempts?: number }>;
}

export interface RateLimiter {
  checkLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean>;
}

export interface NotificationDispatcher {
  dispatch(message: NotificationQueueMessage): Promise<void>;
}

export interface TokenService {
  signAccessToken(user: AuthUser): Promise<string>;
  verifyAccessToken(token: string): Promise<AuthUser | null>;
}

export interface TurnstileVerifier {
  verify(token: string | undefined, remoteIp?: string): Promise<boolean>;
}
