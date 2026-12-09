import { useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { COMPANY_INFO } from '../../shared/constants/company';
import type { CourseSummaryDto, OrderCreatedDto } from '../../shared/contracts/index';

interface OrderCheckoutModalProps {
  course: CourseSummaryDto | null;
  onClose: () => void;
}

export function OrderCheckoutModal({ course, onClose }: OrderCheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderCreatedDto | null>(null);

  if (!course) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!course) return;
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = (await response.json()) as { item?: OrderCreatedDto; message?: string };
      if (!response.ok || !data.item) {
        setError(data.message ?? 'Không thể tạo mã thanh toán. Vui lòng kiểm tra lại thông tin.');
        return;
      }

      setCreatedOrder(data.item);
    } catch {
      setError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="relative w-full max-w-lg rounded-xl border border-stone-200 bg-white p-6">
        <button
          type="button"
          aria-label="Đóng cửa sổ đăng ký"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-stone-100 hover:text-slate-900 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium text-amber-800">Kích hoạt khóa học trực tuyến</p>
        <h2 id="checkout-modal-title" className="mt-1 font-display text-xl font-bold text-slate-900 pr-8">
          {course.title}
        </h2>
        <p className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
          Học phí: {course.priceVnd.toLocaleString('vi-VN')}đ
        </p>

        {!createdOrder ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="order-name" className="block text-xs font-semibold text-slate-800">
                Họ và tên học viên
              </label>
              <input
                id="order-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Trần Minh Quân"
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="order-email" className="block text-xs font-semibold text-slate-800">
                Email nhận tài khoản học
              </label>
              <input
                id="order-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="hocvien@doanhnghiep.vn"
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="order-phone" className="block text-xs font-semibold text-slate-800">
                Số điện thoại (Zalo)
              </label>
              <input
                id="order-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0909982345"
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Đang tạo mã VietQR...' : 'Tạo mã VietQR thanh toán'}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Đã tạo đơn hàng chuyển khoản</span>
              </div>
              <dl className="mt-3 space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <dt>Mã đối soát (Nội dung CK):</dt>
                  <dd className="font-mono font-bold text-slate-900">{createdOrder.orderCode}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Số tiền:</dt>
                  <dd className="font-mono font-bold text-slate-900 tabular-nums">
                    {createdOrder.amountVnd.toLocaleString('vi-VN')}đ
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Đơn vị thụ hưởng:</dt>
                  <dd className="font-medium text-slate-900">{COMPANY_INFO.legalName}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-3 text-xs leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-900">Hướng dẫn 3 bước sau chuyển khoản:</p>
              <p className="mt-1">
                1. Kiểm tra email {createdOrder.customerEmail} để nhận thông tin đăng nhập · 2. Tham gia nhóm Zalo học viên · 3. Liên hệ Hotline {COMPANY_INFO.hotline} nếu cần hỗ trợ kích hoạt gấp.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Hoàn tất
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
