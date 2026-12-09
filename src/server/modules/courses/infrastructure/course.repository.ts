import { eq } from 'drizzle-orm';
import { INITIAL_COURSES, type CourseTier } from '../../../../shared/constants/company';
import type { CourseUpdateDto } from '../../../../shared/contracts/index';
import { createDb } from '../../../shared/db/client';
import { courses, enrollments, lessonProgress } from '../../../shared/db/schema';
import type {
  CourseDetailResult,
  CourseModuleWithLessons,
  CourseRepository,
  EnrollmentRepository,
  MediaPlaybackSigner,
} from '../application/course.repository';
import type { CourseEntity } from '../domain/course.entity';
import { calculateExpiryDate, type EnrollmentEntity } from '../domain/enrollment.entity';

const courseOverrides = new Map<string, CourseEntity>();

function buildCurriculumForCourse(course: CourseEntity): CourseModuleWithLessons[] {
  return [
    {
      id: `${course.id}-mod-1`,
      title: 'Phần 1: Tư duy hệ thống & Chẩn đoán điểm nghẽn chuỗi',
      sortOrder: 1,
      lessons: [
        {
          id: `${course.id}-les-1`,
          moduleId: `${course.id}-mod-1`,
          title: 'Bài 1: Bản đồ 5 nút thắt khiến chuỗi chững lại khi mở rộng điểm bán',
          durationSeconds: 1140,
          videoStreamId: `stream-${course.slug}-01`,
          resourceR2Key: `templates/${course.slug}-audit-checklist.pdf`,
          isFreePreview: true,
        },
        {
          id: `${course.id}-les-2`,
          moduleId: `${course.id}-mod-1`,
          title: 'Bài 2: Thiết lập KPI vận hành cốt lõi & phân tầng trách nhiệm cửa hàng',
          durationSeconds: 1420,
          videoStreamId: `stream-${course.slug}-02`,
          resourceR2Key: `templates/${course.slug}-kpi-sheet.xlsx`,
          isFreePreview: false,
        },
      ],
    },
    {
      id: `${course.id}-mod-2`,
      title: 'Phần 2: Chuẩn hóa SOP thực chiến & Triển khai tại điểm bán',
      sortOrder: 2,
      lessons: [
        {
          id: `${course.id}-les-3`,
          moduleId: `${course.id}-mod-2`,
          title: 'Bài 3: Bộ biểu mẫu kiểm tra ca (Opening / Closing SOP) & Case study thực tế',
          durationSeconds: 1680,
          videoStreamId: `stream-${course.slug}-03`,
          resourceR2Key: `templates/${course.slug}-sop-kit.pdf`,
          isFreePreview: false,
        },
      ],
    },
  ];
}

const memoryEnrollments: EnrollmentEntity[] = [
  {
    id: 'enroll-demo-1',
    userId: 'user-student-demo',
    courseId: 'course-combo-vip',
    orderId: null,
    status: 'active',
    activatedAt: '2026-11-01T00:00:00.000Z',
    expiresAt: '2027-11-01T00:00:00.000Z',
  },
];

const memoryLessonProgress = new Map<string, { completed: boolean; lastPositionSec: number }>();

export class InMemoryCourseRepository implements CourseRepository, EnrollmentRepository {
  private getBaseList(): CourseEntity[] {
    return INITIAL_COURSES.map((item) => {
      const override = courseOverrides.get(item.id);
      return (
        override ?? {
          ...item,
          zaloGroupUrl: `https://zalo.me/g/nangtambanle-${item.slug}`,
        }
      );
    });
  }

  async findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    return filterCourses(this.getBaseList(), filter);
  }

  async findBySlug(slug: string): Promise<CourseEntity | null> {
    return this.getBaseList().find((c) => c.slug === slug) ?? null;
  }

  async findById(id: string): Promise<CourseEntity | null> {
    return this.getBaseList().find((c) => c.id === id) ?? null;
  }

  async findDetailBySlug(slug: string): Promise<CourseDetailResult | null> {
    const course = await this.findBySlug(slug);
    if (!course) return null;
    return {
      course,
      modules: buildCurriculumForCourse(course),
    };
  }

  async updateCourse(courseId: string, patch: CourseUpdateDto): Promise<CourseEntity | null> {
    const current = await this.findById(courseId);
    if (!current) return null;
    const updated: CourseEntity = {
      ...current,
      title: patch.title ?? current.title,
      subtitle: patch.subtitle ?? current.subtitle,
      priceVnd: patch.priceVnd ?? current.priceVnd,
      originalPriceVnd:
        patch.originalPriceVnd !== undefined ? patch.originalPriceVnd : current.originalPriceVnd,
      accessDurationDays: patch.accessDurationDays ?? current.accessDurationDays,
      zaloGroupUrl:
        patch.zaloGroupUrl !== undefined ? patch.zaloGroupUrl : current.zaloGroupUrl,
    };
    courseOverrides.set(courseId, updated);
    return updated;
  }

  async upsertActiveEnrollment(input: {
    userId: string;
    courseId: string;
    orderId: string;
    durationDays: number;
  }): Promise<EnrollmentEntity> {
    const existingIdx = memoryEnrollments.findIndex(
      (e) => e.userId === input.userId && e.courseId === input.courseId
    );
    const nowIso = new Date().toISOString();

    if (existingIdx >= 0) {
      const current = memoryEnrollments[existingIdx];
      const nextExpiry = calculateExpiryDate(current.expiresAt, input.durationDays);
      const updated: EnrollmentEntity = {
        ...current,
        orderId: input.orderId,
        status: 'active',
        expiresAt: nextExpiry,
      };
      memoryEnrollments[existingIdx] = updated;
      return updated;
    }

    const created: EnrollmentEntity = {
      id: crypto.randomUUID(),
      userId: input.userId,
      courseId: input.courseId,
      orderId: input.orderId,
      status: 'active',
      activatedAt: nowIso,
      expiresAt: calculateExpiryDate(null, input.durationDays),
    };
    memoryEnrollments.push(created);
    return created;
  }

  async findUserEnrollments(
    userId: string
  ): Promise<Array<EnrollmentEntity & { course: CourseEntity }>> {
    const coursesList = this.getBaseList();
    return memoryEnrollments
      .filter((e) => e.userId === userId && e.status === 'active')
      .map((enrollment) => {
        const course = coursesList.find((c) => c.id === enrollment.courseId) ?? coursesList[0];
        return { ...enrollment, course };
      });
  }

  async findActiveEnrollment(userId: string, courseId: string): Promise<EnrollmentEntity | null> {
    const now = Date.now();
    return (
      memoryEnrollments.find(
        (e) =>
          e.userId === userId &&
          e.courseId === courseId &&
          e.status === 'active' &&
          new Date(e.expiresAt).getTime() > now
      ) ?? null
    );
  }

  async findExpiringEnrollments(): Promise<
    Array<{ email: string; fullName: string; courseTitle: string; daysRemaining: number }>
  > {
    return [];
  }

  saveLessonProgress(userId: string, lessonId: string, completed: boolean, lastPositionSec: number) {
    memoryLessonProgress.set(`${userId}:${lessonId}`, { completed, lastPositionSec });
  }

  getLessonProgress(userId: string, lessonId: string) {
    return memoryLessonProgress.get(`${userId}:${lessonId}`) ?? { completed: false, lastPositionSec: 0 };
  }
}

export class D1CourseRepository implements CourseRepository {
  constructor(private readonly d1: D1Database) {}

  async findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    const db = createDb(this.d1);
    const rows = await db.select().from(courses).where(eq(courses.status, 'published'));
    const mapped: CourseEntity[] =
      rows.length > 0
        ? rows.map((row) => ({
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
            zaloGroupUrl: row.zaloGroupUrl ?? `https://zalo.me/g/nangtambanle-${row.slug}`,
            isFeatured: row.isFeatured === 1,
          }))
        : INITIAL_COURSES.map((item) => ({
            ...item,
            zaloGroupUrl: `https://zalo.me/g/nangtambanle-${item.slug}`,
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

  async findDetailBySlug(slug: string): Promise<CourseDetailResult | null> {
    const course = await this.findBySlug(slug);
    if (!course) return null;
    return { course, modules: buildCurriculumForCourse(course) };
  }

  async updateCourse(courseId: string, patch: CourseUpdateDto): Promise<CourseEntity | null> {
    const db = createDb(this.d1);
    await db
      .update(courses)
      .set({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.subtitle !== undefined ? { subtitle: patch.subtitle } : {}),
        ...(patch.priceVnd !== undefined ? { priceVnd: patch.priceVnd } : {}),
        ...(patch.originalPriceVnd !== undefined ? { originalPriceVnd: patch.originalPriceVnd } : {}),
        ...(patch.accessDurationDays !== undefined ? { accessDurationDays: patch.accessDurationDays } : {}),
        ...(patch.zaloGroupUrl !== undefined ? { zaloGroupUrl: patch.zaloGroupUrl } : {}),
      })
      .where(eq(courses.id, courseId));

    return this.findById(courseId);
  }
}

export class CloudflareMediaPlaybackSigner implements MediaPlaybackSigner {
  constructor(
    private readonly accountId?: string,
    private readonly signingKey?: string
  ) {}

  async createStreamToken(input: {
    streamId: string;
    watermarkText: string;
    expiresInSeconds: number;
  }): Promise<{ playbackUrl: string; signedToken: string; watermarkText: string }> {
    const exp = Math.floor(Date.now() / 1000) + input.expiresInSeconds;
    const rawPayload = `${input.streamId}:${exp}:${input.watermarkText}`;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawPayload + (this.signingKey ?? 'dev')));
    const signedToken = Array.from(new Uint8Array(digest))
      .slice(0, 16)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const playbackUrl = this.accountId
      ? `https://customer-${this.accountId}.cloudflarestream.com/${input.streamId}/manifest/video.m3u8?token=${signedToken}`
      : `/api/courses/stream-preview/${input.streamId}?token=${signedToken}`;

    return {
      playbackUrl,
      signedToken,
      watermarkText: input.watermarkText,
    };
  }

  createResourceDownloadUrl(r2Key: string): string {
    return `/media/${r2Key}`;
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

export { enrollments, lessonProgress };
