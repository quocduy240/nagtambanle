import type { StoreCountRange } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { BookAndTestimonialsSection } from '../components/BookAndTestimonialsSection';
import { CoachingAndFaqSection } from '../components/CoachingAndFaqSection';
import { CourseCatalogSection } from '../components/CourseCatalogSection';
import { HeroSection } from '../components/HeroSection';
import { PillarsSection } from '../components/PillarsSection';
import { RetailDiagnosticSection } from '../components/RetailDiagnosticSection';

interface HomePageProps {
  courses: CourseSummaryDto[];
  loadingCourses: boolean;
  coursesError: string | null;
  onSelectCourse: (course: CourseSummaryDto) => void;
  onAskAiAdvisor: (prompt: string, storeScale: StoreCountRange) => void;
}

export function HomePage({
  courses,
  loadingCourses,
  coursesError,
  onSelectCourse,
  onAskAiAdvisor,
}: HomePageProps) {
  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <HeroSection
        onSelectPrimaryAction={() => scrollToSection('khoa-hoc')}
        onJumpToDiagnostic={() => scrollToSection('chan-doan')}
      />
      <RetailDiagnosticSection
        courses={courses}
        onSelectCourse={onSelectCourse}
        onAskAiAdvisor={onAskAiAdvisor}
      />
      <PillarsSection courses={courses} onSelectCourse={onSelectCourse} />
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
