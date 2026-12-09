import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Copy, QrCode, Radio, ShieldCheck, X } from 'lucide-react';
import { COMPANY_INFO } from '../../shared/constants/company';
import type { CourseSummaryDto, OrderCreatedDto } from '../../shared/contracts/index';
import { useRouter } from '../app/Router';

interface CheckoutVietQRProps {
  course: CourseSummaryDto | null;
  onClose: () => void;
}

function playPaymentChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.08, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.35);
    });
  } catch {
    // Ignore audio context restriction if user hasn't interacted
  }
}

export function CheckoutVietQR({ course, onClose }: CheckoutVietQRProps) {
  const { navigate } = useRouter();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [needVatInvoice, setNeedVatInvoice] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [invoiceEmail, setInvoiceEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderCreatedDto | null>(null);
  const [paymentChannelState, setPaymentChannelState] = useState<'connecting' | 'ws' | 'polling' | 'paid'>('connecting');
  const [copiedField, setCopiedField] = useState<'code' | 'account' | 'amount' | null>(null);
  const [qrLoadError, setQrLoadError] = useState(false);
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (!createdOrder) return;

    const handlePaid = (redirectUrl: string) => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;
      setPaymentChannelState('paid');
      playPaymentChime();
      setTimeout(() => {
        onClose();
        navigate(redirectUrl);
      }, 600);
    };

    let pollTimer: number | null = null;
    let ws: WebSocket | null = null;
    let stopped = false;

    const startPolling = () => {
      if (pollTimer !== null || stopped) return;
      setPaymentChannelState('polling');
      const checkStatus = async () => {
        try {
          const res = await fetch(`/api/orders/${createdOrder.orderCode}/status`);
          if (!res.ok) return;
          const statusData = (await res.json()) as {
            paymentStatus?: string;
            redirectUrl?: string | null;
          };
          if (statusData.paymentStatus === 'paid') {
            handlePaid(statusData.redirectUrl ?? `/cam-on-dang-ky?code=${createdOrder.orderCode}`);
          }
        } catch {
          // Keep polling silently on transient disconnect
        }
      };
      void checkStatus();
      pollTimer = window.setInterval(() => {
        void checkStatus();
      }, 3000);
    };

    if (!createdOrder.wsUrl) {
      startPolling();
    } else {
      try {
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsEndpoint = createdOrder.wsUrl;
        ws = new WebSocket(`${wsProtocol}//${window.location.host}${wsEndpoint}`);
        ws.onopen = () => {
          if (!stopped) setPaymentChannelState('ws');
        };
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(String(event.data)) as {
              event?: string;
              redirectUrl?: string;
            };
            if (msg.event === 'ORDER_PAID') {
              handlePaid(msg.redirectUrl ?? `/cam-on-dang-ky?code=${createdOrder.orderCode}`);
            }
          } catch {
            // Ignore malformed keepalive packets
          }
        };
        ws.onerror = () => startPolling();
        ws.onclose = () => {
          if (!redirectedRef.current && !stopped) {
            startPolling();
          }
        };
      } catch {
        startPolling();
      }
    }

    return () => {
      stopped = true;
      if (ws && ws.readyState < 2) {
        ws.close();
      }
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
      }
    };
  }, [createdOrder, navigate, onClose]);

  if (!course) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!course) return;
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        courseId: course.id,
        customerName,
        customerEmail,
        customerPhone,
        ...(needVatInvoice
          ? {
              vatInvoice: {
                companyName,
                taxId,
                companyAddress,
                ...(invoiceEmail.trim() ? { invoiceEmail: invoiceEmail.trim() } : {}),
              },
            }
          : {}),
      };

      const response = await fetch('/api/orders/vietqr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { item?: OrderCreatedDto; message?: string };
      if (!response.ok || !data.item) {
        setError(data.message ?? 'Không thể tạo mã VietQR. Vui lòng kiểm tra lại thông tin.');
        return;
      }

      setQrLoadError(false);
      setCreatedOrder(data.item);
    } catch {
      setError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  async function copyValue(field: 'code' | 'account' | 'amount', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  const checkoutStep = !createdOrder ? 1 : paymentChannelState === 'paid' ? 3 : 2;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4"
    >
      <div className="relative my-8 w-full max-w-xl rounded-xl border border-stone-200 bg-white p-6">
        <button
          type="button"
          aria-label="Đóng cửa sổ thanh toán"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-stone-100 hover:text-slate-900 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium text-amber-800">
          Thanh toán VietQR trực tuyến · Kích hoạt tự động 24/7
        </p>
        <h2 id="checkout-modal-title" className="mt-1 pr-8 font-display text-xl font-bold text-slate-900">
          {course.title}
        </h2>
        <p className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
          Học phí: {course.priceVnd.toLocaleString('vi-VN')}đ · Không thu phí giao nhận
        </p>

        <ol
          aria-label="Tiến trình đăng ký khóa học"
          className="mt-4 grid grid-cols-3 gap-2 border-y border-stone-200 py-2.5 text-[11px]"
        >
          {[
            { step: 1, label: '01. Thông tin kích hoạt' },
            { step: 2, label: '02. Quét mã VietQR' },
            { step: 3, label: '03. Kích hoạt ngay' },
          ].map((item) => {
            const active = checkoutStep === item.step;
            const completed = checkoutStep > item.step;
            return (
              <li
                key={item.step}
                className={`font-mono font-semibold tabular-nums ${
                  active
                    ? 'text-amber-800'
                    : completed
                    ? 'text-emerald-700'
                    : 'text-slate-400'
                }`}
              >
                {item.label}
              </li>
            );
          })}
        </ol>

        {!createdOrder ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            </div>

            <div>
              <label htmlFor="order-email" className="block text-xs font-semibold text-slate-800">
                Email nhận tài khoản học tập (OTP đăng nhập)
              </label>
              <input
                id="order-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="ceo@doanhnghiep.vn"
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
              />
            </div>

            <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needVatInvoice}
                  onChange={(e) => setNeedVatInvoice(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-amber-700"
                />
                <span>Xuất hóa đơn GTGT (VAT) cho doanh nghiệp</span>
              </label>

              {needVatInvoice && (
                <div className="mt-3 space-y-3 border-t border-stone-200 pt-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vat-company" className="block text-xs font-medium text-slate-700">
                        Tên công ty
                      </label>
                      <input
                        id="vat-company"
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Công ty TNHH Bán Lẻ ABC"
                        className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="vat-taxid" className="block text-xs font-medium text-slate-700">
                        Mã số thuế
                      </label>
                      <input
                        id="vat-taxid"
                        type="text"
                        required
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                        placeholder="0318567520"
                        className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="vat-address" className="block text-xs font-medium text-slate-700">
                      Địa chỉ đăng ký kinh doanh
                    </label>
                    <input
                      id="vat-address"
                      type="text"
                      required
                      value={companyAddress}
                      onChange={(e) => setCompanyAddress(e.target.value)}
                      placeholder="343 Phạm Ngũ Lão, P. Bến Thành, TP.HCM"
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="vat-email" className="block text-xs font-medium text-slate-700">
                      Email nhận hóa đơn điện tử (tuỳ chọn)
                    </label>
                    <input
                      id="vat-email"
                      type="email"
                      value={invoiceEmail}
                      onChange={(e) => setInvoiceEmail(e.target.value)}
                      placeholder="ketoan@doanhnghiep.vn"
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>Bảo vệ chống spam bằng Cloudflare Turnstile &amp; Đối soát SePay tự động.</span>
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
              {submitting ? 'Đang khởi tạo mã VietQR...' : 'Tạo mã VietQR thanh toán ngay'}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
              <div className="flex flex-col items-center justify-center rounded-xl border border-stone-200 bg-stone-50 p-4 sm:col-span-5">
                {createdOrder.qrUrl && !qrLoadError ? (
                  <img
                    src={createdOrder.qrUrl}
                    alt={`Mã VietQR thanh toán đơn hàng ${createdOrder.orderCode}`}
                    onError={() => setQrLoadError(true)}
                    className="h-44 w-44 rounded-lg border border-stone-200 bg-white object-contain p-1.5"
                  />
                ) : (
                  <div className="flex h-44 w-44 flex-col items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white p-3 text-center">
                    <QrCode className="h-16 w-16 text-slate-900" aria-hidden="true" />
                    <p className="font-mono text-[11px] font-bold text-amber-800">VietinBank · 970415</p>
                    <p className="font-mono text-xs font-semibold text-slate-900">STK: 0909982345</p>
                    <p className="font-mono text-[10px] text-slate-500">{createdOrder.orderCode}</p>
                  </div>
                )}
                <p className="mt-2 text-center text-xs text-slate-500">
                  Quét bằng app Ngân hàng bất kỳ
                </p>
              </div>

              <div className="space-y-3 sm:col-span-7">
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Radio
                      className={`h-3.5 w-3.5 ${
                        paymentChannelState === 'paid' ? 'text-emerald-600' : 'text-amber-700'
                      }`}
                      aria-hidden="true"
                    />
                    {paymentChannelState === 'paid'
                      ? 'Đã nhận chuyển khoản — đang kích hoạt...'
                      : paymentChannelState === 'ws'
                      ? 'Đang chờ đối soát thời gian thực (WebSocket)'
                      : 'Đang theo dõi giao dịch chuyển khoản...'}
                  </span>
                </div>

                <dl className="space-y-2.5 rounded-lg border border-stone-200 bg-white p-3.5 text-xs text-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <dt>Nội dung chuyển khoản:</dt>
                    <dd className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900">{createdOrder.orderCode}</span>
                      <button
                        type="button"
                        onClick={() => void copyValue('code', createdOrder.orderCode)}
                        className="inline-flex items-center gap-1 rounded border border-stone-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        {copiedField === 'code' ? 'Đã chép' : 'Chép'}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Số tài khoản (VietinBank):</dt>
                    <dd className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">0909982345</span>
                      <button
                        type="button"
                        onClick={() => void copyValue('account', '0909982345')}
                        className="inline-flex items-center gap-1 rounded border border-stone-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        {copiedField === 'account' ? 'Đã chép' : 'Chép'}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Số tiền chính xác:</dt>
                    <dd className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-amber-800 tabular-nums">
                        {createdOrder.amountVnd.toLocaleString('vi-VN')}đ
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyValue('amount', String(createdOrder.amountVnd))}
                        className="inline-flex items-center gap-1 rounded border border-stone-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        {copiedField === 'amount' ? 'Đã chép' : 'Chép'}
                      </button>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Đơn vị thụ hưởng:</dt>
                    <dd className="text-right font-medium text-slate-900">{COMPANY_INFO.legalName}</dd>
                  </div>
                </dl>

                <p className="text-xs leading-relaxed text-slate-600">
                  Ngay khi SePay ghi nhận giao dịch, trang sẽ tự động chuyển sang màn hình kích hoạt và gửi thông tin đăng nhập tới{' '}
                  <strong className="text-slate-900">{createdOrder.customerEmail}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/cam-on-dang-ky?code=${createdOrder.orderCode}`);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline underline-offset-4 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đã chuyển khoản xong? Xem hướng dẫn kích hoạt</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-100 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
