import { useMemo, useState } from 'react';
import { ArrowRight, Bot, CheckSquare, Square } from 'lucide-react';
import { STORE_COUNT_RANGES, type StoreCountRange } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';
import {
  RETAIL_BOTTLENECKS,
  recommendCourseForDiagnostic,
  type BottleneckId,
} from '../lib/learning-flow';

interface RetailDiagnosticSectionProps {
  courses: CourseSummaryDto[];
  onSelectCourse: (course: CourseSummaryDto) => void;
  onAskAiAdvisor: (prompt: string, storeScale: StoreCountRange) => void;
}

export function RetailDiagnosticSection({
  courses,
  onSelectCourse,
  onAskAiAdvisor,
}: RetailDiagnosticSectionProps) {
  const { navigate } = useRouter();
  const [storeScale, setStoreScale] = useState<StoreCountRange>('3-5');
  const [selectedIds, setSelectedIds] = useState<BottleneckId[]>(['cx', 'inventory']);

  function toggleBottleneck(id: BottleneckId) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  }

  const recommendation = useMemo(
    () =>
      recommendCourseForDiagnostic({
        selectedBottlenecks: selectedIds,
        storeScale,
        courses,
      }),
    [courses, selectedIds, storeScale]
  );

  const recommendedCourse = recommendation.course;

  return (
    <section id="chan-doan" className="border-b border-stone-200 bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-amber-800">
            Chẩn đoán 5 nút thắt chuỗi bán lẻ
          </p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            Chọn quy mô và điểm nghẽn để hệ thống đề xuất đúng lộ trình
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Dựa trên quy mô điểm bán hiện tại và những vấn đề gây thất thoát lớn nhất, bạn sẽ thấy ngay chương trình phù hợp nhất thay vì học dàn trải.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold text-slate-800">
                Bước 1 · Quy mô chuỗi hiện tại của bạn
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {STORE_COUNT_RANGES.map((range) => {
                  const active = storeScale === range;
                  return (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setStoreScale(range)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-700 bg-amber-50/70 text-amber-950'
                          : 'border-stone-200 bg-stone-50/70 text-slate-700 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <span className="block font-mono text-sm font-bold tabular-nums">
                        {range}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">cửa hàng</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-800">
                Bước 2 · Đánh dấu các nút thắt đang kìm hãm lợi nhuận (chọn 1 hoặc nhiều)
              </p>
              <div className="mt-2.5 space-y-2.5">
                {RETAIL_BOTTLENECKS.map((item) => {
                  const selected = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleBottleneck(item.id)}
                      aria-pressed={selected}
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all duration-150 cursor-pointer ${
                        selected
                          ? 'border-amber-700 bg-amber-50/60'
                          : 'border-stone-200 bg-stone-50/60 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      {selected ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs font-semibold text-amber-800 tabular-nums">
                            {item.code}
                          </span>
                          <span className="font-display text-sm font-bold text-slate-900">
                            {item.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {item.impactNote}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 flex h-full flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white sm:p-7">
              <div>
                <p className="font-mono text-xs font-semibold text-amber-400 tabular-nums">
                  Đề xuất cho chuỗi {storeScale} cửa hàng · {selectedIds.length} điểm nghẽn
                </p>

                <h3
                  className="mt-2.5 font-display text-xl font-bold leading-snug text-white"
                  style={{ textWrap: 'balance' }}
                >
                  {recommendation.headline}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                  {recommendation.reasoning}
                </p>

                {recommendedCourse && (
                  <div className="mt-6 rounded-xl border border-slate-700 bg-slate-800/70 p-4">
                    <p className="text-[11px] font-medium text-amber-300">
                      Lộ trình phù hợp nhất
                    </p>
                    <p className="mt-1 font-display text-base font-bold text-white">
                      {recommendedCourse.title}
                    </p>
                    <p className="mt-1 text-xs text-stone-300">
                      {recommendedCourse.totalLessons} bài giảng ·{' '}
                      {Math.round(recommendedCourse.totalMinutes / 60)} giờ thực hành · Quy mô{' '}
                      {recommendedCourse.targetStoreRange}
                    </p>

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-700 pt-3">
                      <div>
                        <p className="font-mono text-xl font-bold text-white tabular-nums">
                          {recommendedCourse.priceVnd.toLocaleString('vi-VN')}đ
                        </p>
                        {recommendedCourse.originalPriceVnd && (
                          <p className="font-mono text-xs text-stone-400 line-through tabular-nums">
                            {recommendedCourse.originalPriceVnd.toLocaleString('vi-VN')}đ
                          </p>
                        )}
                      </div>

                      {recommendation.savingsVnd > 0 && (
                        <p className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                          Tiết kiệm {recommendation.savingsVnd.toLocaleString('vi-VN')}đ ({recommendation.savingsPercent}%)
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {recommendedCourse && (
                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectCourse(recommendedCourse)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Đăng ký lộ trình đề xuất (VietQR)</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/khoa-hoc/${recommendedCourse.slug}`)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-stone-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Xem đề cương chi tiết
                    </button>

                    <button
                      type="button"
                      onClick={() => onAskAiAdvisor(recommendation.suggestedAiPrompt, storeScale)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-transparent px-4 py-2.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hỏi Trợ lý AI</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
