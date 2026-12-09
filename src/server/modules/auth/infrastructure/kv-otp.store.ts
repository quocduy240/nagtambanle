import type { OtpStore, RateLimiter } from '../application/ports';

interface OtpRecord {
  otpHash: string;
  attempts: number;
  expiresAtMs: number;
}

const memoryOtpStore = new Map<string, OtpRecord>();
const memoryRateLimits = new Map<string, { count: number; resetAtMs: number }>();

export class KvOtpStore implements OtpStore {
  constructor(private readonly kv?: KVNamespace) {}

  async saveOtp(email: string, otpHash: string, ttlSeconds: number): Promise<void> {
    const record: OtpRecord = {
      otpHash,
      attempts: 0,
      expiresAtMs: Date.now() + ttlSeconds * 1000,
    };

    if (this.kv) {
      await this.kv.put(`otp:${email}`, JSON.stringify(record), { expirationTtl: ttlSeconds });
      return;
    }

    memoryOtpStore.set(email, record);
  }

  async verifyAndConsumeOtp(
    email: string,
    otpHash: string
  ): Promise<{ ok: boolean; reason?: 'expired' | 'invalid' | 'locked'; remainingAttempts?: number }> {
    const raw = this.kv
      ? await this.kv.get<OtpRecord>(`otp:${email}`, 'json')
      : memoryOtpStore.get(email) ?? null;

    if (!raw || raw.expiresAtMs < Date.now()) {
      if (!this.kv) memoryOtpStore.delete(email);
      return { ok: false, reason: 'expired' };
    }

    if (raw.attempts >= 5) {
      return { ok: false, reason: 'locked', remainingAttempts: 0 };
    }

    if (raw.otpHash !== otpHash) {
      const updated: OtpRecord = { ...raw, attempts: raw.attempts + 1 };
      const ttlRemaining = Math.max(10, Math.ceil((raw.expiresAtMs - Date.now()) / 1000));
      if (this.kv) {
        await this.kv.put(`otp:${email}`, JSON.stringify(updated), { expirationTtl: ttlRemaining });
      } else {
        memoryOtpStore.set(email, updated);
      }

      if (updated.attempts >= 5) {
        return { ok: false, reason: 'locked', remainingAttempts: 0 };
      }
      return { ok: false, reason: 'invalid', remainingAttempts: 5 - updated.attempts };
    }

    if (this.kv) {
      await this.kv.delete(`otp:${email}`);
    } else {
      memoryOtpStore.delete(email);
    }

    return { ok: true };
  }
}

export class KvRateLimiter implements RateLimiter {
  constructor(private readonly kv?: KVNamespace) {}

  async checkLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
    const now = Date.now();
    if (this.kv) {
      const current = await this.kv.get<{ count: number; resetAtMs: number }>(`rl:${key}`, 'json');
      if (!current || current.resetAtMs < now) {
        await this.kv.put(
          `rl:${key}`,
          JSON.stringify({ count: 1, resetAtMs: now + windowSeconds * 1000 }),
          { expirationTtl: windowSeconds }
        );
        return true;
      }
      if (current.count >= maxRequests) {
        return false;
      }
      const ttl = Math.max(5, Math.ceil((current.resetAtMs - now) / 1000));
      await this.kv.put(
        `rl:${key}`,
        JSON.stringify({ count: current.count + 1, resetAtMs: current.resetAtMs }),
        { expirationTtl: ttl }
      );
      return true;
    }

    const current = memoryRateLimits.get(key);
    if (!current || current.resetAtMs < now) {
      memoryRateLimits.set(key, { count: 1, resetAtMs: now + windowSeconds * 1000 });
      return true;
    }
    if (current.count >= maxRequests) {
      return false;
    }
    current.count += 1;
    return true;
  }
}
