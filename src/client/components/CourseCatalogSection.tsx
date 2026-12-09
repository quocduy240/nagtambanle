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
            const savingsVnd =
              course.originalPriceVnd && course.originalPriceVnd > course.priceVnd
                ? course.originalPriceVnd - course.priceVnd
                : 0;
            const featured = course.isFeatured;

            return (
              <article
                key={course.id}
                className={`flex flex-col justify-between rounded-xl border p-6 transition-all duration-150 hover:-translate-y-0.5 ${
                  featured
                    ? 'order-first md:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:gap-8 border-slate-900 bg-slate-900 text-white'
                    : 'border-stone-200 bg-white text-slate-900 hover:border-stone-300'
                }`}
              >
                <div className={featured ? 'lg:flex-1' : ''}>
                  <div
                    className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ${
                      featured ? 'text-stone-300' : 'text-slate-500'
                    }`}
                  >
                    <span className={`font-medium ${featured ? 'text-amber-300' : 'text-amber-800'}`}>
                      {TIER_LABELS[course.tier]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{course.targetStoreRange}</span>
                    {featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-white">Khuyên dùng</span>
                      </>
                    )}
                  </div>

                  <h3 className={`mt-2 font-display font-bold ${featured ? 'text-xl sm:text-2xl' : 'text-lg'}`}>
                    <a
                      href={`/khoa-hoc/${course.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/khoa-hoc/${course.slug}`);
                      }}
                      className={`underline-offset-4 hover:underline ${
                        featured ? 'text-white hover:text-amber-300' : 'text-slate-900 hover:text-amber-800'
                      }`}
                    >
                      {course.title}
                    </a>
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      featured ? 'max-w-2xl text-stone-300' : 'text-slate-600'
                    }`}
                  >
                    {course.subtitle}
                  </p>

                  <div
                    className={`mt-4 flex flex-wrap items-center gap-4 text-xs tabular-nums ${
                      featured ? 'text-stone-300' : 'text-slate-600'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Check
                        className={`h-3.5 w-3.5 ${featured ? 'text-amber-400' : 'text-amber-700'}`}
                        aria-hidden="true"
                      />
                      {course.totalLessons} bài giảng
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        className={`h-3.5 w-3.5 ${featured ? 'text-amber-400' : 'text-amber-700'}`}
                        aria-hidden="true"
                      />
                      {hours} giờ · Truy cập {accessYears}
                    </span>
                  </div>
                </div>

                <div
                  className={`mt-6 flex items-end justify-between border-t pt-4 ${
                    featured
                      ? 'border-slate-800 lg:mt-0 lg:min-w-[300px] lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0'
                      : 'border-stone-200'
                  }`}
                >
                  <div className={featured ? 'lg:text-right' : ''}>
                    <p
                      className={`font-mono font-bold tabular-nums ${
                        featured ? 'text-2xl text-white' : 'text-xl text-slate-900'
                      }`}
                    >
                      {formatVnd(course.priceVnd)}
                    </p>
                    <div className={`mt-0.5 flex flex-wrap items-center gap-2 ${featured ? 'lg:justify-end' : ''}`}>
                      {course.originalPriceVnd && (
                        <p
                          className={`font-mono text-xs line-through tabular-nums ${
                            featured ? 'text-stone-400' : 'text-slate-400'
                          }`}
                        >
                          {formatVnd(course.originalPriceVnd)}
                        </p>
                      )}
                      {savingsVnd > 0 && (
                        <p
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            featured ? 'text-amber-300' : 'text-amber-800'
                          }`}
                        >
                          Tiết kiệm {formatVnd(savingsVnd)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 ${featured ? 'lg:mt-4' : ''}`}>
                    <button
                      type="button"
                      onClick={() => navigate(`/khoa-hoc/${course.slug}`)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        featured
                          ? 'border-slate-700 bg-slate-800 text-stone-100 hover:bg-slate-700'
                          : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100'
                      }`}
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        featured
                          ? 'bg-amber-600 text-white hover:bg-amber-700'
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
