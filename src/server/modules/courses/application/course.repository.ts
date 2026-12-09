import { INITIAL_COURSES, type CourseTier } from '../../../../shared/constants/company';
import type { CourseUpdateDto } from '../../../../shared/contracts/index';
import type { OrderPaidEvent } from '../../../shared/events/event-bus';
import type { NotificationDispatcher, AuthRepository } from '../../auth/application/ports';
import type { CourseEntity } from '../domain/course.entity';
import { calculateExpiryDate, type EnrollmentEntity } from '../domain/enrollment.entity';

export interface CourseLessonItem {
  id: string;
  moduleId: string;
  title: string;
  durationSeconds: number;
  videoStreamId: string;
  resourceR2Key: string | null;
  isFreePreview: boolean;
}

export interface CourseModuleWithLessons {
  id: string;
  title: string;
  sortOrder: number;
  lessons: CourseLessonItem[];
}

export interface CourseDetailResult {
  course: CourseEntity;
  modules: CourseModuleWithLessons[];
}

export interface CourseRepository {
  findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]>;
  findBySlug(slug: string): Promise<CourseEntity | null>;
  findById(id: string): Promise<CourseEntity | null>;
  findDetailBySlug(slug: string): Promise<CourseDetailResult | null>;
  updateCourse(courseId: string, patch: CourseUpdateDto): Promise<CourseEntity | null>;
}

export interface EnrollmentRepository {
  upsertActiveEnrollment(input: {
    userId: string;
    courseId: string;
    orderId: string;
    durationDays: number;
  }): Promise<EnrollmentEntity>;
  findUserEnrollments(userId: string): Promise<Array<EnrollmentEntity & { course: CourseEntity }>>;
  findActiveEnrollment(userId: string, courseId: string): Promise<EnrollmentEntity | null>;
  findExpiringEnrollments(daysAhead: number): Promise<Array<{ email: string; fullName: string; courseTitle: string; daysRemaining: number }>>;
}

export interface MediaPlaybackSigner {
  createStreamToken(input: {
    streamId: string;
    watermarkText: string;
    expiresInSeconds: number;
  }): Promise<{ playbackUrl: string; signedToken: string; watermarkText: string }>;
  createResourceDownloadUrl(r2Key: string): string | null;
}

export class ListCoursesUseCase {
  constructor(private readonly courseRepo: CourseRepository) {}

  async execute(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    return this.courseRepo.findAll(filter);
  }
}

export class GetCourseDetailUseCase {
  constructor(private readonly courseRepo: CourseRepository) {}

  async execute(slug: string): Promise<CourseDetailResult | null> {
    return this.courseRepo.findDetailBySlug(slug);
  }
}

export class ActivateEnrollmentOnOrderPaidHandler {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly courseRepo: CourseRepository,
    private readonly enrollmentRepo: EnrollmentRepository,
    private readonly dispatcher: NotificationDispatcher,
    private readonly appUrl: string
  ) {}

  async handle(event: OrderPaidEvent): Promise<void> {
    const user = await this.authRepo.upsertStudentByEmail({
      email: event.payload.customerEmail,
      fullName: event.payload.customerName,
      phone: event.payload.customerPhone,
    });

    const course = await this.courseRepo.findById(event.payload.courseId);
    const durationDays = course?.accessDurationDays ?? 365;
    const courseTitle = course?.title ?? 'Khóa học Nâng Tầm Bán Lẻ';
    const zaloGroupUrl = 'https://zalo.me/g/nangtambanle-hocvien';

    await this.enrollmentRepo.upsertActiveEnrollment({
      userId: user.id,
      courseId: event.payload.courseId,
      orderId: event.payload.orderId,
      durationDays,
    });

    await this.dispatcher.dispatch({
      type: 'SEND_COURSE_ACTIVATED_EMAIL',
      email: user.email,
      customerName: user.fullName,
      courseTitle,
      orderCode: event.payload.orderCode,
      zaloGroupUrl,
      portalUrl: `${this.appUrl}/community`,
    });

    await this.dispatcher.dispatch({
      type: 'SEND_ZALO_ZNS',
      phone: event.payload.customerPhone,
      customerName: user.fullName,
      courseTitle,
      orderCode: event.payload.orderCode,
      zaloGroupUrl,
    });

    await this.dispatcher.dispatch({
      type: 'SEND_TELEGRAM_ALERT',
      title: `Đơn hàng mới đã thanh toán (${event.payload.orderCode})`,
      details: `${user.fullName} · ${event.payload.customerPhone} · ${courseTitle} · ${event.payload.amountVnd.toLocaleString('vi-VN')}đ`,
    });
  }
}

export class GetLessonPlaybackUseCase {
  constructor(
    private readonly enrollmentRepo: EnrollmentRepository,
    private readonly courseRepo: CourseRepository,
    private readonly playbackSigner: MediaPlaybackSigner
  ) {}

  async execute(input: {
    userId: string;
    userEmail: string;
    userPhone?: string | null;
    courseId: string;
    lessonId: string;
  }) {
    const course = await this.courseRepo.findById(input.courseId);
    if (!course) {
      return null;
    }

    const detail = await this.courseRepo.findDetailBySlug(course.slug);
    const lesson = detail?.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.id === input.lessonId);

    if (!lesson) {
      return null;
    }

    if (!lesson.isFreePreview) {
      const active = await this.enrollmentRepo.findActiveEnrollment(input.userId, course.id);
      if (!active) {
        return { forbidden: true as const };
      }
    }

    const watermarkText = input.userPhone
      ? `${input.userEmail} · ${input.userPhone}`
      : input.userEmail;

    const streamInfo = await this.playbackSigner.createStreamToken({
      streamId: lesson.videoStreamId,
      watermarkText,
      expiresInSeconds: 7200,
    });

    return {
      forbidden: false as const,
      lesson,
      playbackUrl: streamInfo.playbackUrl,
      signedToken: streamInfo.signedToken,
      watermarkText: streamInfo.watermarkText,
      resourceUrl: lesson.resourceR2Key
        ? this.playbackSigner.createResourceDownloadUrl(lesson.resourceR2Key)
        : null,
    };
  }
}

export { calculateExpiryDate, INITIAL_COURSES };
