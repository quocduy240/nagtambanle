import { useEffect, useState } from 'react';
import { INITIAL_COURSES } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { BookAndTestimonialsSection } from '../components/BookAndTestimonialsSection';
import { CoachingAndFaqSection } from '../components/CoachingAndFaqSection';
import { CourseCatalogSection } from '../components/CourseCatalogSection';
import { HeaderNav } from '../components/HeaderNav';
import { HeroSection } from '../components/HeroSection';
import { OrderCheckoutModal } from '../components/OrderCheckoutModal';
import { PillarsSection } from '../components/PillarsSection';
import { SiteFooter } from '../components/SiteFooter';

export function PlatformApp() {
  const [courses, setCourses] = useState<CourseSummaryDto[]>(() =>
    INITIAL_COURSES.map((item) => ({ ...item }))
  );
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CourseSummaryDto | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const response = await fetch('/api/courses');
        if (!response.ok) {
          throw new Error('Không thể tải danh sách khóa học');
        }
        const data = (await response.json()) as { items?: CourseSummaryDto[] };
        if (!cancelled && Array.isArray(data.items) && data.items.length > 0) {
          setCourses(data.items);
        }
      } catch (err) {
        if (!cancelled) {
          setCoursesError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu khóa học');
        }
      } finally {
        if (!cancelled) {
          setLoadingCourses(false);
        }
      }
    }
    loadCourses();
    return () => {
      cancelled = true;
    };
  }, []);

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  const featuredCourse = courses.find((c) => c.isFeatured) ?? courses[0] ?? null;

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      <HeaderNav onOpenOrderModal={() => setSelectedCourse(featuredCourse)} />

      <main>
        <HeroSection onSelectPrimaryAction={() => scrollToSection('khoa-hoc')} />
        <PillarsSection />
        <CourseCatalogSection
          courses={courses}
          loading={loadingCourses}
          error={coursesError}
          onSelectCourse={(course) => setSelectedCourse(course)}
          onScrollToCoaching={() => scrollToSection('coaching')}
        />
        <BookAndTestimonialsSection />
        <CoachingAndFaqSection />
      </main>

      <SiteFooter />

      <OrderCheckoutModal
        key={selectedCourse?.id ?? 'closed'}
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />
    </div>
  );
}
