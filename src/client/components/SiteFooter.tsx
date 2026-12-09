import { COMPANY_INFO, FOUNDER_PROFILE } from '../../shared/constants/company';

export function SiteFooter() {
  return (
    <footer className="bg-slate-900 py-12 text-stone-300">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-display text-lg font-bold text-white">{COMPANY_INFO.legalName}</p>
            <p className="mt-2 text-sm text-stone-400">
              Mã số thuế: <span className="font-mono text-stone-200">{COMPANY_INFO.taxId}</span> · Đại diện pháp luật: {COMPANY_INFO.legalRepresentative}
            </p>
            <p className="mt-2 text-sm text-stone-400">
              Địa chỉ: {COMPANY_INFO.address}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-white">Hỗ trợ học viên</p>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li>
                Hotline:{' '}
                <a href={`tel:${COMPANY_INFO.hotline}`} className="font-mono text-stone-200 hover:text-white">
                  {COMPANY_INFO.hotline}
                </a>
              </li>
              <li>
                Email:{' '}
                <a href={`mailto:${COMPANY_INFO.email}`} className="text-stone-200 hover:text-white">
                  {COMPANY_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-white">Chuyên gia &amp; Kênh</p>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li>Giảng viên: {FOUNDER_PROFILE.name}</li>
              <li>
                <a
                  href={COMPANY_INFO.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-stone-200 hover:text-white"
                >
                  YouTube @NangTamBanLe
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-stone-500">
          © {new Date().getFullYear()} {COMPANY_INFO.legalName}. Toàn bộ nội dung và chương trình đào tạo được chuẩn hóa trên một tên miền hợp nhất.
        </div>
      </div>
    </footer>
  );
}
