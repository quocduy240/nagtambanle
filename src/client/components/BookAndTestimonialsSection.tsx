import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { FOUNDER_PROFILE, TESTIMONIALS } from '../../shared/constants/company';

export function BookAndTestimonialsSection() {
  const [bookImgFailed, setBookImgFailed] = useState(false);

  return (
    <section id="sach" className="border-b border-stone-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Book Showcase */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
              {!bookImgFailed ? (
                <img
                  src="/src/assets/images/cx_book_editorial_1796821355638.jpg"
                  alt={`Sách ${FOUNDER_PROFILE.book.title} của tác giả ${FOUNDER_PROFILE.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setBookImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-center">
                  <BookOpen className="h-10 w-10 text-amber-700" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-bold text-slate-900">
                    {FOUNDER_PROFILE.book.title}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium text-amber-800">
              Ấn phẩm chuyên khảo · {FOUNDER_PROFILE.book.publisher}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {FOUNDER_PROFILE.book.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Hệ thống hóa 11 bước xây dựng trải nghiệm khách hàng tại điểm bán, cách đo lường tiêu chuẩn cứng – tiêu chuẩn mềm và phương pháp giữ chân khách hàng bền vững cho doanh nghiệp bán lẻ Việt Nam.
            </p>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-stone-200 py-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Tác giả</dt>
                <dd className="mt-1 font-semibold text-slate-900">{FOUNDER_PROFILE.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Độ dày</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {FOUNDER_PROFILE.book.pages} trang
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Giá bìa</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {FOUNDER_PROFILE.book.coverPriceVnd.toLocaleString('vi-VN')}đ
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mt-16 border-t border-stone-200 pt-14">
          <p className="text-xs font-medium text-amber-800">Chứng thực từ lãnh đạo chuỗi</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Góc nhìn từ các nhà sáng lập và CEO đồng hành
          </h3>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/70 p-6"
              >
                <p className="text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
                <footer className="mt-6 border-t border-stone-200 pt-4">
                  <p className="font-display text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.role} · {item.organization}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
