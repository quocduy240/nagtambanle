import type { CourseTier } from '../../../../shared/constants/company';
import type { CourseEntity } from '../domain/course.entity';

export interface CourseRepository {
  findAll(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]>;
  findBySlug(slug: string): Promise<CourseEntity | null>;
  findById(id: string): Promise<CourseEntity | null>;
}

export class ListCoursesUseCase {
  constructor(private readonly courseRepo: CourseRepository) {}

  async execute(filter?: { tier?: CourseTier; query?: string }): Promise<CourseEntity[]> {
    return this.courseRepo.findAll(filter);
  }
}

export class GetCourseBySlugUseCase {
  constructor(private readonly courseRepo: CourseRepository) {}

  async execute(slug: string): Promise<CourseEntity | null> {
    return this.courseRepo.findBySlug(slug);
  }
}
