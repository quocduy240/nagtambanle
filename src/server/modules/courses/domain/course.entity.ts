import type { CourseTier } from '../../../../shared/constants/company';

export interface CourseEntity {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  tier: CourseTier;
  targetStoreRange: string;
  priceVnd: number;
  originalPriceVnd: number | null;
  accessDurationDays: number;
  totalLessons: number;
  totalMinutes: number;
  zaloGroupUrl?: string | null;
  isFeatured: boolean;
}

export function calculateCourseExpirationIso(activatedAt: Date, durationDays: number): string {
  const expiresAt = new Date(activatedAt.getTime() + durationDays * 24 * 60 * 60 * 1000);
  return expiresAt.toISOString();
}

export function calculateSavingsPercent(priceVnd: number, originalPriceVnd: number | null): number {
  if (!originalPriceVnd || originalPriceVnd <= priceVnd) {
    return 0;
  }
  return Math.round(((originalPriceVnd - priceVnd) / originalPriceVnd) * 100);
}
