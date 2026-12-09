import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';
import { CourseCatalogSection } from '../components/CourseCatalogSection';

interface CoursesPageProps {
  courses: CourseSummaryDto[];
  loading: boolean;
  error: string | null;
  onSelectCourse: (course: CourseSummaryDto) => void;
}

export function CoursesPage({ courses, loading, error, onSelectCourse }: CoursesPageProps) {
  const { navigate } = useRouter();

  return (
    <CourseCatalogSection
      courses={courses}
      loading={loading}
      error={error}
      onSelectCourse={onSelectCourse}
      onScrollToCoaching={() => navigate('/coaching')}
    />
  );
}
