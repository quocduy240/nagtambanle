import { Hono } from 'hono';
import { CourseFilterSchema } from '../../../../shared/contracts/index';
import { NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { GetCourseBySlugUseCase, ListCoursesUseCase } from '../application/course.repository';
import { D1CourseRepository, InMemoryCourseRepository } from '../infrastructure/course.repository';

export const coursesRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

function resolveRepo(bindings: AppBindings) {
  return bindings.DB ? new D1CourseRepository(bindings.DB) : new InMemoryCourseRepository();
}

coursesRoutes.get('/', async (c) => {
  const parsed = CourseFilterSchema.safeParse({
    tier: c.req.query('tier') || undefined,
    q: c.req.query('q') || undefined,
  });

  if (!parsed.success) {
    throw new ValidationError('Bộ lọc khóa học không hợp lệ', parsed.error.flatten());
  }

  const useCase = new ListCoursesUseCase(resolveRepo(c.env));
  const items = await useCase.execute({
    tier: parsed.data.tier,
    query: parsed.data.q,
  });

  return c.json({ items });
});

coursesRoutes.get('/:slug', async (c) => {
  const slug = c.req.param('slug');
  const useCase = new GetCourseBySlugUseCase(resolveRepo(c.env));
  const course = await useCase.execute(slug);
  if (!course) {
    throw new NotFoundError('Không tìm thấy khóa học yêu cầu');
  }
  return c.json({ item: course });
});
