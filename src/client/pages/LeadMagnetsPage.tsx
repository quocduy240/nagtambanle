import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Download, FileSpreadsheet } from 'lucide-react';
import { saveResourceOffline } from '../hooks/usePWA';

interface LeadMagnetItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  fileR2Key: string;
  downloadCount: number;
}

export function LeadMagnetsPage() {
  const [items, setItems] = useState<LeadMagnetItem[]>([]);
  const [selected, setSelected] = useState<LeadMagnetItem | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimedUrl, setClaimedUrl] = useState<string | null>(null);
  const [offlineSaved, setOfflineSaved] = useState(false);

  useEffect(() => {
    fetch('/api/cms/lead-magnets')
      .then((r) => r.json() as Promise<{ items?: LeadMagnetItem[] }>)
      .then((d) => {
        if (Array.isArray(d.items)) {
          setItems(d.items);
          setSelected(d.items[0] ?? null);
        }
      })
      .catch(() => {});
  }, []);

  async function handleClaim(e: FormEvent<HTMLFormElement>) {
    if (!selected) return;
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setClaimedUrl(null);
    setOfflineSaved(false);

    try {
      const res = await fetch(`/api/cms/lead-magnets/${selected.slug}/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          ...(phone.trim() ? { phone: phone.trim() } : {}),
        }),
      });
      const data = (await res.json()) as {
        downloadUrl?: string;
        message?: string;
      };
      if (!res.ok || !data.downloadUrl) {
        setError(data.message ?? 'Không thể tải biểu mẫu. Vui lòng kiểm tra thông tin.');
        return;
      }
      setClaimedUrl(data.downloadUrl);
      const cached = await saveResourceOffline(data.downloadUrl);
      setOfflineSaved(cached);
    } catch {
      setError('Lỗi kết nối máy chủ, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-stone-50 py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-amber-800">Kho biểu mẫu vận hành miễn phí</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Tải bộ Checklist CX, Công ca &amp; Lương 3P thực chiến
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Biểu mẫu được sử dụng trực tiếp trong các chương trình đào tạo của Nâng Tầm Bán Lẻ, hỗ trợ lưu offline ngay trên ứng dụng PWA để áp dụng tại cửa hàng.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelected(item);
                    setClaimedUrl(null);
                    setError(null);
                  }}
                  className={`block w-full rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                    active ? 'border-amber-700 bg-white' : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                      {item.downloadCount} lượt tải
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <p className="text-xs font-medium text-amber-800">Nhận link tải trực tiếp</p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                {selected?.title ?? 'Chọn tài liệu bên trái'}
              </h2>

              <form onSubmit={handleClaim} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="lm-name" className="block text-xs font-semibold text-slate-800">
                    Họ và tên
                  </label>
                  <input
                    id="lm-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Minh Anh"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lm-email" className="block text-xs font-semibold text-slate-800">
                    Email nhận tài liệu
                  </label>
                  <input
                    id="lm-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@chuoi.vn"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lm-phone" className="block text-xs font-semibold text-slate-800">
                    Số điện thoại Zalo (tùy chọn)
                  </label>
                  <input
                    id="lm-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909982345"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selected}
                  className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang mở khóa tài liệu...' : 'Nhận tài liệu miễn phí'}
                </button>
              </form>

              {claimedUrl && (
                <div className="mt-4 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Đã sẵn sàng tải xuống</span>
                  </div>
                  {offlineSaved && (
                    <p>Tài liệu cũng đã được lưu offline vào bộ nhớ PWA của thiết bị.</p>
                  )}
                  <a
                    href={claimedUrl}
                    download
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 font-semibold text-white hover:bg-emerald-900"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tải file ngay</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
