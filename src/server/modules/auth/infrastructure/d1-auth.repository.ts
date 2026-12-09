import { eq } from 'drizzle-orm';
import { createDb } from '../../../shared/db/client';
import { users } from '../../../shared/db/schema';
import { normalizeEmail, type AuthUser } from '../domain/auth.entity';
import type { AuthRepository } from '../application/ports';

const seedUsers: AuthUser[] = [
  {
    id: 'user-admin-linh',
    email: 'donghanh@nangtambanle.com',
    fullName: 'Nguyễn Duy Linh',
    phone: '0909982345',
    role: 'admin',
    companyName: 'Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ',
    storeCountRange: '20+',
  },
  {
    id: 'user-student-demo',
    email: 'hocvien@nangtambanle.com',
    fullName: 'Trần Minh Quân',
    phone: '0909123456',
    role: 'student',
    companyName: 'Chuỗi Bán Lẻ Demo',
    storeCountRange: '3-5',
  },
];

const memoryUsersByEmail = new Map<string, AuthUser>(
  seedUsers.map((u) => [normalizeEmail(u.email), u])
);

export class D1AuthRepository implements AuthRepository {
  constructor(private readonly d1: D1Database) {}

  async findUserByEmail(email: string): Promise<AuthUser | null> {
    const db = createDb(this.d1);
    const normalized = normalizeEmail(email);
    const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      phone: row.phone,
      role: row.role,
      companyName: row.companyName,
      storeCountRange: row.storeCountRange,
    };
  }

  async upsertStudentByEmail(input: {
    email: string;
    fullName?: string;
    phone?: string;
  }): Promise<AuthUser> {
    const existing = await this.findUserByEmail(input.email);
    if (existing) return existing;

    const db = createDb(this.d1);
    const normalized = normalizeEmail(input.email);
    const id = crypto.randomUUID();
    const fullName = input.fullName?.trim() || normalized.split('@')[0] || 'Học viên';

    await db.insert(users).values({
      id,
      email: normalized,
      fullName,
      phone: input.phone ?? null,
      role: 'student',
    });

    return {
      id,
      email: normalized,
      fullName,
      phone: input.phone ?? null,
      role: 'student',
    };
  }

  async findUserById(id: string): Promise<AuthUser | null> {
    const db = createDb(this.d1);
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      phone: row.phone,
      role: row.role,
      companyName: row.companyName,
      storeCountRange: row.storeCountRange,
    };
  }
}

export class InMemoryAuthRepository implements AuthRepository {
  async findUserByEmail(email: string): Promise<AuthUser | null> {
    return memoryUsersByEmail.get(normalizeEmail(email)) ?? null;
  }

  async upsertStudentByEmail(input: {
    email: string;
    fullName?: string;
    phone?: string;
  }): Promise<AuthUser> {
    const normalized = normalizeEmail(input.email);
    const existing = memoryUsersByEmail.get(normalized);
    if (existing) return existing;

    const created: AuthUser = {
      id: crypto.randomUUID(),
      email: normalized,
      fullName: input.fullName?.trim() || normalized.split('@')[0] || 'Học viên',
      phone: input.phone ?? null,
      role: 'student',
    };
    memoryUsersByEmail.set(normalized, created);
    return created;
  }

  async findUserById(id: string): Promise<AuthUser | null> {
    for (const user of memoryUsersByEmail.values()) {
      if (user.id === id) return user;
    }
    return null;
  }
}
