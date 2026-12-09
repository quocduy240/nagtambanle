export interface EnrollmentEntity {
  id: string;
  userId: string;
  courseId: string;
  orderId: string | null;
  status: 'active' | 'expired' | 'revoked';
  activatedAt: string;
  expiresAt: string;
}

export function calculateExpiryDate(
  currentExpiryIso: string | null | undefined,
  durationDays: number,
  now: Date = new Date()
): string {
  const currentTime = currentExpiryIso ? new Date(currentExpiryIso).getTime() : 0;
  const baseMs = currentTime > now.getTime() ? currentTime : now.getTime();
  return new Date(baseMs + durationDays * 24 * 60 * 60 * 1000).toISOString();
}
