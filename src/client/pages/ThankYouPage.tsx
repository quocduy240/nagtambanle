import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, LogIn } from 'lucide-react';
import { COMPANY_INFO, TESTIMONIALS } from '../../shared/constants/company';
import { useRouter } from '../app/Router';

interface OrderSummary {
  orderCode: string;
  courseTitle: string;
  customerEmail: string;
  amountVnd: number;
  paymentStatus: string;
}

export function ThankYouPage() {
  const { search, navigate } = useRouter();
  const orderCode = new URLSearchParams(search).get('code') ?? '';
  const [order, setOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    // Ensure client-side route also enforces noindex, nofollow alongside Worker X-Robots-Tag
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const previousContent = meta.content;
    meta.content = 'noindex, nofollow';
    return () => {
      if (meta) {
        meta.content = previousContent || 'index, follow';
      }
    };
  }, []);

  useEffect(() => {
    if (!orderCode) return;
    fetch(`/api/orders/${encodeURIComponent(orderCode)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ item?: OrderSummary }>) : null))
      .then((d) => {
        if (d?.item) setOrder(d.item);
      })
      .catch(() => {});
  }, [orderCode]);

  return (
    <section className="bg-stone-50 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            <p className="text-xs font-semibold">Xác nhận đăng ký chương trình đào tạo</p>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Cảm ơn bạn đã đồng hành cùng Nâng Tầm Bán Lẻ
          </h1>

          {order ? (
            <dl className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">Mã đơn hàng</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900">{order.orderCode}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Chương trình</dt>
                <dd className="mt-1 font-semibold text-slate-900">{order.courseTitle}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Trạng thái</dt>
                <dd className="mt-1 font-semibold text-emerald-800">
                  {order.paymentStatus === 'paid'
                    ? 'Đã kích hoạt tự động'
                    : 'Đang chờ xác nhận chuyển khoản'}
                </dd>
              </div>
            </dl>
          ) : null}

          <div className="mt-8">
            <h2 className="font-display text-lg font-bold text-slate-900">
              3 bước kích hoạt tài khoản &amp; vào lớp học
            </h2>
            <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <li className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <p className="font-mono text-xs font-bold text-amber-800">Bước 01</p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  Kiểm tra hộp thư Email
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Hệ thống gửi email xác nhận kích hoạt khóa học kèm mã OTP đăng nhập không cần mật khẩu tới{' '}
                  {order?.customerEmail ?? 'email bạn đã đăng ký'}.
                </p>
              </li>
              <li className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <p className="font-mono text-xs font-bold text-amber-800">Bước 02</p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  Đăng nhập Cổng Học Viên
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Mở Cổng Học Viên PWA để xem video Stream, tải bộ biểu mẫu SOP và cài đặt lên màn hình chính.
                </p>
              </li>
              <li className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <p className="font-mono text-xs font-bold text-amber-800">Bước 03</p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  Tham gia nhóm Zalo &amp; Hỏi đáp
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Vào nhóm Zalo riêng của lớp để nhận lịch Zoom Q&amp;A trực tiếp cùng chuyên gia Nguyễn Duy Linh.
                </p>
              </li>
            </ol>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-6">
            <button
              type="button"
              onClick={() => navigate('/dang-nhap')}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Đăng nhập Cổng Học Viên ngay</span>
            </button>
            <a
              href="https://zalo.me/g/nangtambanle-vip"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100"
            >
              <span>Tham gia nhóm Zalo lớp học</span>
              <ExternalLink className="h-4 w-4 text-amber-700" aria-hidden="true" />
            </a>
            <span className="text-xs text-slate-500">
              Cần hỗ trợ gấp? Gọi Hotline <strong className="font-mono text-slate-900">{COMPANY_INFO.hotline}</strong>
            </span>
          </div>
        </div>

        {/* Real Founder Testimonials (Zero Lorem Ipsum) */}
        <div className="mt-10">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Chia sẻ từ các lãnh đạo chuỗi đã áp dụng thành công
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5"
              >
                <p className="text-xs leading-relaxed text-slate-700">“{item.quote}”</p>
                <footer className="mt-4 border-t border-stone-200 pt-3">
                  <p className="font-display text-xs font-bold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500">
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
