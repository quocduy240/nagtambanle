import { THREE_PILLARS } from '../../shared/constants/company';

export function PillarsSection() {
  return (
    <section id="tru-cot" className="border-b border-stone-200 bg-white py-16 sm:py-20">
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
            Mỗi chương trình đào tạo tập trung giải quyết dứt điểm bài toán thực tế tại cửa hàng thay vì lý thuyết hàn lâm.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {THREE_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/70 p-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-amber-800 tabular-nums">
                  {pillar.index}. Trụ cột chuyên môn
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.summary}</p>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-stone-200 pt-5 text-sm text-slate-700">
                {pillar.bullets.map((bullet) => (
                  <li key={bullet} className="leading-relaxed">
                    — {bullet}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
