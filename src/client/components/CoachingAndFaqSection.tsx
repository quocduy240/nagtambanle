import { useState, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { CONTACT_FAQS, STORE_COUNT_RANGES, type StoreCountRange } from '../../shared/constants/company';

export function CoachingAndFaqSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [brandName, setBrandName] = useState('');
  const [storeCountRange, setStoreCountRange] = useState<StoreCountRange>('3-5');
  const [painPoint, setPainPoint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const response = await fetch('/api/crm/coaching-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          brandName,
          storeCountRange,
          painPoint,
        }),
      });

      const data = (await response.json()) as { message?: string; ok?: boolean };
      if (!response.ok) {
        setSubmitError(data.message ?? 'Vui lòng kiểm tra lại các trường thông tin.');
        return;
      }

      setSubmitSuccess(
        data.message ??
          'Đã ghi nhận yêu cầu tư vấn Coaching 1-1. Đội ngũ sẽ liên hệ trong 24 giờ làm việc.'
      );
      setFullName('');
      setEmail('');
      setPhone('');
      setBrandName('');
      setPainPoint('');
    } catch {
      setSubmitError('Không thể kết nối máy chủ, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="coaching" className="border-b border-stone-200 bg-stone-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Coaching Lead Form */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-amber-800">Tư vấn chuyên sâu 1-1 / 1-4</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Đặt lịch đánh giá vận hành chuỗi
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Dành cho chủ doanh nghiệp bán lẻ đang mở rộng điểm bán, cần tái cấu trúc sơ đồ tổ chức, lương 3P hoặc kiểm soát dòng tiền tồn kho.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4 rounded-xl border border-stone-200 bg-white p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="coaching-name" className="block text-xs font-semibold text-slate-800">
                    Họ và tên
                  </label>
                  <input
                    id="coaching-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="coaching-phone" className="block text-xs font-semibold text-slate-800">
                    Số điện thoại / Zalo
                  </label>
                  <input
                    id="coaching-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909982345"
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="coaching-email" className="block text-xs font-semibold text-slate-800">
                    Email công việc
                  </label>
                  <input
                    id="coaching-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ceo@thuonghieu.vn"
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="coaching-stores" className="block text-xs font-semibold text-slate-800">
                    Quy mô số cửa hàng
                  </label>
                  <select
                    id="coaching-stores"
                    value={storeCountRange}
                    onChange={(e) => setStoreCountRange(e.target.value as StoreCountRange)}
                    className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  >
                    {STORE_COUNT_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range} cửa hàng
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="coaching-brand" className="block text-xs font-semibold text-slate-800">
                  Tên thương hiệu / Chuỗi
                </label>
                <input
                  id="coaching-brand"
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ví dụ: Chuỗi Thực Phẩm An Lành"
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="coaching-pain" className="block text-xs font-semibold text-slate-800">
                  Bài toán vận hành ưu tiên tháo gỡ
                </label>
                <textarea
                  id="coaching-pain"
                  required
                  rows={3}
                  value={painPoint}
                  onChange={(e) => setPainPoint(e.target.value)}
                  placeholder="Ví dụ: Đang có 5 cửa hàng nhưng nhân sự nghỉ việc nhiều, tồn kho chênh lệch khi mở thêm điểm mới..."
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                />
              </div>

              {submitError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {submitError}
                </p>
              )}

              {submitSuccess && (
                <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  {submitSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ đặt lịch trao đổi 1-1'}
              </button>
            </form>
          </div>

          {/* 4 Standardized FAQs */}
          <div id="hoi-dap" className="lg:col-span-6">
            <p className="text-xs font-medium text-amber-800">Giải đáp học viên</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Câu hỏi thường gặp
            </h2>

            <div className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
              {CONTACT_FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.question} className="p-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left font-display text-sm font-bold text-slate-900 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
