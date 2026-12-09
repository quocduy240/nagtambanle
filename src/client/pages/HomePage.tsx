import type { CourseSummaryDto } from '../../shared/contracts/index';
import { BookAndTestimonialsSection } from '../components/BookAndTestimonialsSection';
import { CoachingAndFaqSection } from '../components/CoachingAndFaqSection';
import { CourseCatalogSection } from '../components/CourseCatalogSection';
import { HeroSection } from '../components/HeroSection';
import { PillarsSection } from '../components/PillarsSection';

interface HomePageProps {
  courses: CourseSummaryDto[];
  loadingCourses: boolean;
  coursesError: string | null;
  onSelectCourse: (course: CourseSummaryDto) => void;
}

export function HomePage({
  courses,
  loadingCourses,
  coursesError,
  onSelectCourse,
}: HomePageProps) {
  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <HeroSection onSelectPrimaryAction={() => scrollToSection('khoa-hoc')} />
      <PillarsSection />
      <CourseCatalogSection
        courses={courses}
        loading={loadingCourses}
        error={coursesError}
        onSelectCourse={onSelectCourse}
        onScrollToCoaching={() => scrollToSection('coaching')}
      />
      <BookAndTestimonialsSection />
      <CoachingAndFaqSection />
    </>
  );
}
