import { SignJWT, jwtVerify } from 'jose';
import type { UserRole } from '../../../../shared/constants/company';
import type { TokenService } from '../application/ports';
import type { AuthUser } from '../domain/auth.entity';

let ephemeralDevSecret: Uint8Array | null = null;

function getJwtSecretBytes(configuredSecret?: string): Uint8Array {
  if (configuredSecret && configuredSecret.length >= 16) {
    return new TextEncoder().encode(configuredSecret);
  }
  if (!ephemeralDevSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    ephemeralDevSecret = bytes;
  }
  return ephemeralDevSecret;
}

export class JoseTokenService implements TokenService {
  private readonly secret: Uint8Array;

  constructor(jwtSecret?: string) {
    this.secret = getJwtSecretBytes(jwtSecret);
  }

  async signAccessToken(user: AuthUser): Promise<string> {
    return new SignJWT({
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(this.secret);
  }

  async verifyAccessToken(token: string): Promise<AuthUser | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret);
      if (!payload.sub || typeof payload.email !== 'string') {
        return null;
      }
      const role = (payload.role as UserRole) ?? 'student';
      return {
        id: payload.sub,
        email: payload.email,
        fullName: typeof payload.fullName === 'string' ? payload.fullName : 'Học viên',
        role,
      };
    } catch {
      return null;
    }
  }
}
