import { useEffect, useState } from 'react';
import { INITIAL_COURSES, type StoreCountRange } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { AuthProvider } from './AuthContext';
import { RouterProvider, useRouter } from './Router';
import { CheckoutVietQR } from '../components/CheckoutVietQR';
import { MainLayout } from '../components/MainLayout';
import {
  RetailAdvisorWidget,
  type ExternalAiAskRequest,
} from '../components/ai/RetailAdvisorWidget';
import { BlogPage } from '../pages/BlogPage';
import { BookPage } from '../pages/BookPage';
import { ContactPage } from '../pages/ContactPage';
import { CourseDetailPage } from '../pages/CourseDetailPage';
import { CoursesPage } from '../pages/CoursesPage';
import { HomePage } from '../pages/HomePage';
import { LeadMagnetsPage } from '../pages/LeadMagnetsPage';
import { LoginPage } from '../pages/LoginPage';
import { PostDetailPage } from '../pages/PostDetailPage';
import { StudentPortalPage } from '../pages/StudentPortalPage';
import { ThankYouPage } from '../pages/ThankYouPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { CommunityQATab } from '../components/community/CommunityQATab';

function PlatformShell() {
  const { pathname } = useRouter();
  const [courses, setCourses] = useState<CourseSummaryDto[]>(() =>
    INITIAL_COURSES.map((item) => ({ ...item }))
  );
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CourseSummaryDto | null>(null);
  const [aiAskRequest, setAiAskRequest] = useState<ExternalAiAskRequest | null>(null);
  const [qaPrefill, setQaPrefill] = useState<{ title: string; courseId?: string } | null>(null);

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
    void loadCourses();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleAskAiAdvisor(prompt: string, storeScale: StoreCountRange) {
    setAiAskRequest({
      id: Date.now(),
      prompt,
      storeCountRange: storeScale,
    });
  }

  const featuredCourse = courses.find((c) => c.isFeatured) ?? courses[0] ?? null;
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  function renderCurrentRoute() {
    if (normalizedPath === '/') {
      return (
        <HomePage
          courses={courses}
          loadingCourses={loadingCourses}
          coursesError={coursesError}
          onSelectCourse={(course) => setSelectedCourse(course)}
          onAskAiAdvisor={handleAskAiAdvisor}
        />
      );
    }

    if (normalizedPath === '/khoa-hoc') {
      return (
        <CoursesPage
          courses={courses}
          loading={loadingCourses}
          error={coursesError}
          onSelectCourse={(course) => setSelectedCourse(course)}
        />
      );
    }

    if (normalizedPath.startsWith('/khoa-hoc/')) {
      const slug = normalizedPath.replace('/khoa-hoc/', '');
      return (
        <CourseDetailPage
          slug={slug}
          fallbackCourses={courses}
          onSelectCourse={(course) => setSelectedCourse(course)}
        />
      );
    }

    if (normalizedPath === '/sach') {
      return <BookPage />;
    }

    if (normalizedPath === '/coaching' || normalizedPath === '/lien-he') {
      return <ContactPage />;
    }

    if (normalizedPath === '/kien-thuc') {
      return <BlogPage />;
    }

    if (normalizedPath.startsWith('/kien-thuc/')) {
      const slug = normalizedPath.replace('/kien-thuc/', '');
      return <PostDetailPage slug={slug} />;
    }

    if (normalizedPath === '/qua-tang') {
      return <LeadMagnetsPage />;
    }

    if (normalizedPath === '/cam-on-dang-ky') {
      return <ThankYouPage />;
    }

    if (normalizedPath === '/dang-nhap' || normalizedPath === '/login') {
      return <LoginPage />;
    }

    if (normalizedPath === '/community') {
      return (
        <StudentPortalPage
          onAskQuestionAboutLesson={(lessonTitle, activeCourseId) => {
            setQaPrefill({ title: `Thắc mắc bài "${lessonTitle}"`, courseId: activeCourseId });
          }}
          communityTabContent={
            <CommunityQATab
              initialTitle={qaPrefill?.title}
              initialCourseId={qaPrefill?.courseId}
            />
          }
        />
      );
    }

    if (normalizedPath === '/admin') {
      return <AdminDashboardPage courses={courses} onCoursesChanged={setCourses} />;
    }

    return (
      <HomePage
        courses={courses}
        loadingCourses={loadingCourses}
        coursesError={coursesError}
        onSelectCourse={(course) => setSelectedCourse(course)}
        onAskAiAdvisor={handleAskAiAdvisor}
      />
    );
  }

  return (
    <MainLayout onQuickCheckoutFeatured={() => setSelectedCourse(featuredCourse)}>
      {renderCurrentRoute()}

      <CheckoutVietQR
        key={selectedCourse?.id ?? 'closed'}
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />

      {!normalizedPath.startsWith('/admin') && (
        <RetailAdvisorWidget
          courses={courses}
          onSelectCourseForCheckout={(course) => setSelectedCourse(course)}
          externalAskRequest={aiAskRequest}
        />
      )}
    </MainLayout>
  );
}

export function PlatformApp() {
  return (
    <AuthProvider>
      <RouterProvider>
        <PlatformShell />
      </RouterProvider>
    </AuthProvider>
  );
}
