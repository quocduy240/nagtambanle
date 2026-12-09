import { useState, type FormEvent } from 'react';
import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import type { AuthUserProfileDto } from '../../shared/contracts/index';
import { useAuth } from '../app/AuthContext';
import { useRouter } from '../app/Router';

export function LoginPage() {
  const { setSession } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleRequestOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfoMessage(null);

    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        message?: string;
        devOtpPreview?: string;
      };
      if (!res.ok) {
        setError(data.message ?? 'Không thể gửi mã OTP. Vui lòng kiểm tra lại email.');
        return;
      }

      const previewNote = data.devOtpPreview
        ? ` (Mã kiểm thử môi trường dev: ${data.devOtpPreview})`
        : '';
      setInfoMessage((data.message ?? 'Đã gửi mã OTP 6 số tới email của bạn.') + previewNote);
      setStep('otp');
    } catch {
      setError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, otpCode }),
      });
      const data = (await res.json()) as {
        user?: AuthUserProfileDto;
        accessToken?: string;
        message?: string;
      };
      if (!res.ok || !data.user || !data.accessToken) {
        setError(data.message ?? 'Mã OTP không đúng hoặc đã hết hạn.');
        return;
      }

      setSession(data.user, data.accessToken);
      if (data.user.role === 'admin' || data.user.role === 'instructor') {
        navigate('/admin');
      } else {
        navigate('/community');
      }
    } catch {
      setError('Không thể xác thực mã OTP. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-stone-50 py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Xác thực Zero-Trust không cần mật khẩu</span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Đăng nhập Cổng Học Viên
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Nhập email đã dùng khi đăng ký khóa học để nhận mã OTP 6 chữ số hoặc đăng nhập nhanh bằng tài khoản Google.
          </p>

          {step === 'email' ? (
            <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-800">
                  Email học viên / quản trị viên
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hocvien@nangtambanle.com"
                    className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Đang gửi mã OTP...' : 'Nhận mã OTP 6 số qua Email'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              {infoMessage && (
                <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  {infoMessage}
                </p>
              )}

              <div>
                <label htmlFor="login-otp" className="block text-xs font-semibold text-slate-800">
                  Nhập mã OTP 6 chữ số đã gửi tới {email}
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    id="login-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 font-mono text-base tracking-widest text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Đang xác thực...' : 'Xác nhận & Vào Cổng Học Viên'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtpCode('');
                  setError(null);
                }}
                className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Đổi email khác hoặc gửi lại OTP
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-stone-200 pt-5">
            <a
              href="/api/auth/google"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-stone-100"
            >
              <span>Tiếp tục với tài khoản Google (OAuth)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
