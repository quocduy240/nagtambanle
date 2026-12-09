import { useMemo, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import type { CourseTier } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';
import { CourseComparisonMatrix } from './CourseComparisonMatrix';

interface CourseCatalogSectionProps {
  courses: CourseSummaryDto[];
  loading: boolean;
  error: string | null;
  onSelectCourse: (course: CourseSummaryDto) => void;
  onScrollToCoaching: () => void;
}

const FILTER_OPTIONS: { id: 'all' | CourseTier; label: string }[] = [
  { id: 'all', label: 'Tất cả lộ trình' },
  { id: 'basic', label: 'Cơ bản (1–2 điểm)' },
  { id: 'advanced', label: 'Chuyên đề (2–5 điểm)' },
  { id: 'combo_vip', label: 'Combo VIP (3–19+ điểm)' },
  { id: 'bootcamp', label: '10 Ngày Thực Chiến' },
];

const TIER_LABELS: Record<CourseTier, string> = {
  basic: 'Cơ bản',
  advanced: 'Chuyên đề Nâng cao',
  combo_vip: 'Combo VIP 10 tuần',
  bootcamp: 'Thực chiến',
  coaching: 'Coaching 1-1',
};

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function CourseCatalogSection({
  courses,
  loading,
  error,
  onSelectCourse,
  onScrollToCoaching,
}: CourseCatalogSectionProps) {
  const { navigate } = useRouter();
  const [activeFilter, setActiveFilter] = useState<'all' | CourseTier>('all');

  const filteredCourses = useMemo(() => {
    if (activeFilter === 'all') {
      return courses;
    }
    return courses.filter((course) => course.tier === activeFilter);
  }, [activeFilter, courses]);

  return (
    <section id="khoa-hoc" className="border-b border-stone-200 bg-stone-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-800">Lộ trình đào tạo hợp nhất</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              So sánh các chương trình theo quy mô chuỗi cửa hàng
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Lọc khóa học theo quy mô"
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-stone-200 bg-white p-1"
          >
            {FILTER_OPTIONS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <CourseComparisonMatrix />
        </div>

        {loading && courses.length === 0 && (
          <p className="mt-8 text-sm text-slate-600">Đang tải danh sách khóa học...</p>
        )}

        {error && (
          <p className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const accessYears = course.accessDurationDays >= 730 ? '2 năm' : '1 năm';
            const hours = Math.round(course.totalMinutes / 60);
            return (
              <article
                key={course.id}
                className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                  course.isFeatured ? 'border-amber-700 bg-white' : 'border-stone-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-amber-800">{TIER_LABELS[course.tier]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.targetStoreRange}</span>
                    {course.isFeatured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900">Khuyên dùng</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    <a
                      href={`/khoa-hoc/${course.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/khoa-hoc/${course.slug}`);
                      }}
                      className="hover:text-amber-800 hover:underline underline-offset-4"
                    >
                      {course.title}
                    </a>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.subtitle}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {course.totalLessons} bài giảng
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {hours} giờ · Truy cập {accessYears}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-between border-t border-stone-200 pt-4">
                  <div>
                    <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                      {formatVnd(course.priceVnd)}
                    </p>
                    {course.originalPriceVnd && (
                      <p className="font-mono text-xs text-slate-400 line-through tabular-nums">
                        {formatVnd(course.originalPriceVnd)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/khoa-hoc/${course.slug}`)}
                      className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        course.isFeatured
                          ? 'bg-amber-700 text-white hover:bg-amber-800'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      Đăng ký
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white px-6 py-4">
          <p className="text-sm text-slate-700">
            Cần đánh giá trực tiếp mô hình tổ chức cho chuỗi trên 10 điểm bán?
          </p>
          <button
            type="button"
            onClick={onScrollToCoaching}
            className="text-sm font-semibold text-amber-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Đặt lịch trao đổi 1-1 cùng Nguyễn Duy Linh →
          </button>
        </div>
      </div>
    </section>
  );
}
