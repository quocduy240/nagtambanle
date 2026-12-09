import { Hono } from 'hono';
import { CourseContracts, CourseFilterSchema } from '../../../../shared/contracts/index';
import { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { ForbiddenError, NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import { requireAuth } from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import {
  GetCourseDetailUseCase,
  GetLessonPlaybackUseCase,
  ListCoursesUseCase,
} from '../application/course.repository';
import {
  CloudflareMediaPlaybackSigner,
  D1CourseRepository,
  InMemoryCourseRepository,
} from '../infrastructure/course.repository';

export const coursesRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
export const myCoursesRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const sharedMemoryRepo = new InMemoryCourseRepository();

function resolveCourseRepo(bindings: AppBindings) {
  return bindings.DB ? new D1CourseRepository(bindings.DB) : sharedMemoryRepo;
}

coursesRoutes.get('/', async (c) => {
  const parsed = CourseFilterSchema.safeParse({
    tier: c.req.query('tier') || undefined,
    q: c.req.query('q') || undefined,
  });

  if (!parsed.success) {
    throw new ValidationError('Bộ lọc khóa học không hợp lệ', parsed.error.flatten());
  }

  const useCase = new ListCoursesUseCase(resolveCourseRepo(c.env));
  const items = await useCase.execute({
    tier: parsed.data.tier,
    query: parsed.data.q,
  });

  return c.json({ items });
});

coursesRoutes.get('/:slug', async (c) => {
  const slug = c.req.param('slug');
  const useCase = new GetCourseDetailUseCase(resolveCourseRepo(c.env));
  const detail = await useCase.execute(slug);
  if (!detail) {
    throw new NotFoundError('Không tìm thấy khóa học yêu cầu');
  }

  new FunnelTracker(c.env.FUNNEL_METRICS).track('view_course', detail.course.slug);
  return c.json({ item: detail.course, modules: detail.modules });
});

myCoursesRoutes.use('*', requireAuth);

myCoursesRoutes.get('/', async (c) => {
  const userId = c.get('userId')!;
  const items = await sharedMemoryRepo.findUserEnrollments(userId);
  return c.json({ items });
});

myCoursesRoutes.get('/:courseId/lessons/:lessonId/playback', async (c) => {
  const userId = c.get('userId')!;
  const userEmail = c.get('userEmail') ?? 'hocvien@nangtambanle.com';
  const courseId = c.req.param('courseId');
  const lessonId = c.req.param('lessonId');

  const useCase = new GetLessonPlaybackUseCase(
    sharedMemoryRepo,
    resolveCourseRepo(c.env),
    new CloudflareMediaPlaybackSigner(c.env.CF_STREAM_ACCOUNT_ID, c.env.CF_STREAM_SIGNING_KEY)
  );

  const result = await useCase.execute({
    userId,
    userEmail,
    courseId,
    lessonId,
  });

  if (!result) {
    throw new NotFoundError('Không tìm thấy bài giảng yêu cầu');
  }
  if (result.forbidden) {
    throw new ForbiddenError('Vui lòng đăng ký hoặc gia hạn khóa học để xem bài giảng này');
  }

  const progress = sharedMemoryRepo.getLessonProgress(userId, lessonId);
  return c.json({ ...result, progress });
});

myCoursesRoutes.post('/:courseId/progress', async (c) => {
  const userId = c.get('userId')!;
  const body = await c.req.json().catch(() => null);
  const parsed = CourseContracts.LessonProgressUpdateSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Dữ liệu tiến độ học chưa hợp lệ', parsed.error.flatten());
  }

  sharedMemoryRepo.saveLessonProgress(
    userId,
    parsed.data.lessonId,
    parsed.data.completed,
    parsed.data.lastPositionSec
  );

  return c.json({ ok: true });
});
