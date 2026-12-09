import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Lock, PlayCircle } from 'lucide-react';
import { FOUNDER_PROFILE } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';

interface LessonItem {
  id: string;
  moduleId: string;
  title: string;
  durationSeconds: number;
  videoStreamId: string;
  resourceR2Key: string | null;
  isFreePreview: boolean;
}

interface ModuleWithLessons {
  id: string;
  title: string;
  sortOrder: number;
  lessons: LessonItem[];
}

interface CourseDetailPageProps {
  slug: string;
  fallbackCourses: CourseSummaryDto[];
  onSelectCourse: (course: CourseSummaryDto) => void;
}

export function CourseDetailPage({
  slug,
  fallbackCourses,
  onSelectCourse,
}: CourseDetailPageProps) {
  const { navigate } = useRouter();
  const [course, setCourse] = useState<CourseSummaryDto | null>(
    () => fallbackCourses.find((c) => c.slug === slug) ?? null
  );
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [previewLesson, setPreviewLesson] = useState<LessonItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadDetail() {
      setLoading(true);
      setError(null);
      setPreviewLesson(null);
      try {
        const res = await fetch(`/api/courses/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          throw new Error('Không tìm thấy thông tin khóa học yêu cầu');
        }
        const data = (await res.json()) as {
          item?: CourseSummaryDto;
          modules?: ModuleWithLessons[];
        };
        if (!cancelled && data.item) {
          setCourse(data.item);
          const loadedModules = Array.isArray(data.modules) ? data.modules : [];
          setModules(loadedModules);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Lỗi tải chi tiết khóa học');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading && !course) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <p className="text-sm text-slate-600">Đang tải giáo trình khóa học...</p>
      </section>
    );
  }

  if (error && !course) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
        <button
          type="button"
          onClick={() => navigate('/khoa-hoc')}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-800 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách khóa học
        </button>
      </section>
    );
  }

  if (!course) return null;

  const accessYears = course.accessDurationDays >= 730 ? '2 năm' : '1 năm';
  const savingsVnd =
    course.originalPriceVnd && course.originalPriceVnd > course.priceVnd
      ? course.originalPriceVnd - course.priceVnd
      : 0;

  return (
    <section className="bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/khoa-hoc')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Tất cả khóa học
        </button>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-amber-800">
              Quy mô phù hợp: {course.targetStoreRange} · Giảng viên {FOUNDER_PROFILE.name}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{course.subtitle}</p>

            {previewLesson && (
              <div
                aria-live="polite"
                className="mt-6 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-5 text-white"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                      Bài giảng học thử miễn phí · {Math.round(previewLesson.durationSeconds / 60)} phút
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-white">
                      {previewLesson.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewLesson(null)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-stone-300 hover:bg-slate-800 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-stone-300">
                  Nội dung tóm tắt SOP thực chiến: hướng dẫn bóc tách chỉ số tại điểm bán, mẫu phân công trách nhiệm giữa Cửa hàng trưởng – Giám sát khu vực và bộ checklist kiểm tra đầu ca trước giờ mở cửa.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                  <span className="font-mono text-[11px] text-stone-400">
                    Stream ID: {previewLesson.videoStreamId}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectCourse(course)}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                  >
                    Mở khóa toàn bộ {course.totalLessons} bài qua VietQR
                  </button>
                </div>
              </div>
            )}

            <div className="mt-8 space-y-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Đề cương bài giảng &amp; Tài nguyên thực hành
              </h2>

              {modules.map((mod) => (
                <div key={mod.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                  <div className="border-b border-stone-200 bg-stone-50 px-5 py-3">
                    <h3 className="font-display text-sm font-bold text-slate-900">{mod.title}</h3>
                  </div>
                  <ul className="divide-y divide-stone-200">
                    {mod.lessons.map((lesson) => {
                      const isPreviewOpen = previewLesson?.id === lesson.id;
                      return (
                        <li
                          key={lesson.id}
                          className={`flex items-center justify-between gap-4 px-5 py-3.5 text-sm ${
                            isPreviewOpen ? 'bg-amber-50/60' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {lesson.isFreePreview ? (
                              <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                            ) : (
                              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                            )}
                            <div>
                              <p className="font-medium text-slate-800">{lesson.title}</p>
                              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                {Math.round(lesson.durationSeconds / 60)} phút
                                {lesson.resourceR2Key ? ' · Kèm biểu mẫu SOP/Checklist' : ''}
                              </p>
                            </div>
                          </div>
                          {lesson.isFreePreview && (
                            <button
                              type="button"
                              onClick={() => setPreviewLesson(lesson)}
                              className="shrink-0 rounded-lg border border-amber-700/30 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 cursor-pointer"
                            >
                              {isPreviewOpen ? 'Đang xem' : 'Học thử'}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-6">
              <p className="text-xs font-medium text-slate-500">Học phí ưu đãi</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {course.priceVnd.toLocaleString('vi-VN')}đ
                </p>
                {course.originalPriceVnd && (
                  <p className="font-mono text-sm text-slate-400 line-through tabular-nums">
                    {course.originalPriceVnd.toLocaleString('vi-VN')}đ
                  </p>
                )}
              </div>
              {savingsVnd > 0 && (
                <p className="mt-1 font-mono text-xs font-semibold text-amber-800 tabular-nums">
                  Tiết kiệm ngay {savingsVnd.toLocaleString('vi-VN')}đ so với học phí gốc
                </p>
              )}

              <ul className="mt-5 space-y-2.5 border-y border-stone-200 py-4 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>{course.totalLessons} video bài giảng thực chiến quay sẵn</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>Thời hạn truy cập Cổng học viên: {accessYears}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Tham gia Cộng đồng hỏi đáp kín &amp; nhóm Zalo lớp học</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Hỗ trợ xuất hóa đơn VAT điện tử cho doanh nghiệp</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => onSelectCourse(course)}
                className="mt-5 w-full rounded-lg bg-amber-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-800 cursor-pointer"
              >
                Đăng ký học ngay (VietQR 24/7)
              </button>
              <p className="mt-2.5 text-center text-[11px] text-slate-500">
                Kích hoạt tự động ngay khi chuyển khoản thành công
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
