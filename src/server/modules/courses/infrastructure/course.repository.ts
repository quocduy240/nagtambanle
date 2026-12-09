import { eq } from 'drizzle-orm';
import { INITIAL_COURSES, type CourseTier } from '../../../../shared/constants/company';
import { createDb } from '../../../shared/db/client';
import { courses } from '../../../shared/db/schema';
import type { CourseRepository } from '../application/course.repository';
import type { CourseEntity } from '../domain/course.entity';

export class D1CourseRepository implements CourseRepository {
  constructor(private readonly d1: D1Database) {}

  async findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    const db = createDb(this.d1);
    const rows = await db.select().from(courses).where(eq(courses.status, 'published'));
    const mapped: CourseEntity[] = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle ?? '',
      tier: row.tier,
      targetStoreRange: row.targetStoreRange ?? '',
      priceVnd: row.priceVnd,
      originalPriceVnd: row.originalPriceVnd ?? null,
      accessDurationDays: row.accessDurationDays,
      totalLessons: row.totalLessons,
      totalMinutes: row.totalMinutes,
      isFeatured: row.isFeatured === 1,
    }));

    return filterCourses(mapped, filter);
  }

  async findBySlug(slug: string): Promise<CourseEntity | null> {
    const all = await this.findAll();
    return all.find((c) => c.slug === slug) ?? null;
  }

  async findById(id: string): Promise<CourseEntity | null> {
    const all = await this.findAll();
    return all.find((c) => c.id === id) ?? null;
  }
}

export class InMemoryCourseRepository implements CourseRepository {
  private readonly items: CourseEntity[] = INITIAL_COURSES.map((item) => ({ ...item }));

  async findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    return filterCourses(this.items, filter);
  }

  async findBySlug(slug: string): Promise<CourseEntity | null> {
    return this.items.find((c) => c.slug === slug) ?? null;
  }

  async findById(id: string): Promise<CourseEntity | null> {
    return this.items.find((c) => c.id === id) ?? null;
  }
}

function filterCourses(
  items: CourseEntity[],
  filter?: { tier?: CourseTier; query?: string }
): CourseEntity[] {
  return items.filter((course) => {
    if (filter?.tier && course.tier !== filter.tier) {
      return false;
    }
    if (filter?.query) {
      const q = filter.query.toLowerCase();
      return (
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.targetStoreRange.toLowerCase().includes(q)
      );
    }
    return true;
  });
}
