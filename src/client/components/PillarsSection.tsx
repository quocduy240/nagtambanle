import { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { THREE_PILLARS } from '../../shared/constants/company';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';

interface PillarsSectionProps {
  courses?: CourseSummaryDto[];
  onSelectCourse?: (course: CourseSummaryDto) => void;
}

const PILLAR_COURSE_SLUGS: Record<string, { slug: string; outcome: string }> = {
  cx: {
    slug: 'trai-nghiem-khach-hang',
    outcome: 'Tăng tỷ lệ khách quay lại và nâng giá trị vòng đời khách hàng (CLV) đồng nhất mọi chi nhánh.',
  },
  merchandising: {
    slug: 'quan-tri-hang-hoa',
    outcome: 'Giải phóng dòng tiền kẹt trong tồn kho chậm luân chuyển và giữ đủ mã hàng chủ lực.',
  },
  operations: {
    slug: 'van-hanh-noi-bo',
    outcome: 'Chuẩn hóa sơ đồ tổ chức, định biên công ca và quỹ lương 3P để chuỗi vận hành tự động.',
  },
};

export function PillarsSection({ courses = [], onSelectCourse }: PillarsSectionProps) {
  const { navigate } = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  const activePillar = THREE_PILLARS[activeIndex] ?? THREE_PILLARS[0];
  const pillarMeta = PILLAR_COURSE_SLUGS[activePillar.id] ?? PILLAR_COURSE_SLUGS.cx;
  const matchedCourse = courses.find((c) => c.slug === pillarMeta.slug) ?? null;

  return (
    <section id="tru-cot" className="border-b border-stone-200 bg-stone-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-amber-800">Hệ quy chiếu chuyên môn</p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            3 trụ cột cốt lõi giúp chuỗi tự vận hành trơn tru khi nhân rộng
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Chọn từng trụ cột để xem bộ tiêu chuẩn thực hành, SOP áp dụng tại cửa hàng và chuyên đề chuyên sâu tương ứng.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div role="tablist" aria-label="3 trụ cột vận hành chuỗi" className="space-y-3 lg:col-span-5">
            {THREE_PILLARS.map((pillar, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full rounded-xl border p-5 text-left transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'border-amber-700 bg-white'
                      : 'border-stone-200 bg-white/70 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <p className="font-mono text-xs font-semibold text-amber-800 tabular-nums">
                    {pillar.index}. Trụ cột chuyên môn
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pillar.summary}</p>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={activePillar.title}
            className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">Trụ cột {activePillar.index}</span>
                <span aria-hidden="true">·</span>
                <span>Triển khai thực tế tại điểm bán</span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-bold text-white">
                {activePillar.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-stone-300">{pillarMeta.outcome}</p>

              <ul className="mt-6 space-y-3.5 border-t border-slate-800 pt-6">
                {activePillar.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-100">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col justify-between gap-4 border-t border-slate-800 pt-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-medium text-stone-400">Chuyên đề chuyên sâu đi kèm</p>
                <p className="mt-0.5 font-display text-base font-bold text-white">
                  {matchedCourse?.title ?? activePillar.title}
                </p>
                {matchedCourse && (
                  <p className="mt-0.5 font-mono text-xs text-amber-300 tabular-nums">
                    {matchedCourse.priceVnd.toLocaleString('vi-VN')}đ · {matchedCourse.totalLessons} bài giảng
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/khoa-hoc/${pillarMeta.slug}`)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-stone-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Xem đề cương
                </button>
                {matchedCourse && onSelectCourse && (
                  <button
                    type="button"
                    onClick={() => onSelectCourse(matchedCourse)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Đăng ký ngay</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
