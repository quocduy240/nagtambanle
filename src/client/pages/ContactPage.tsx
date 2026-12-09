import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../../shared/constants/company';
import { CoachingAndFaqSection } from '../components/CoachingAndFaqSection';

export function ContactPage() {
  return (
    <div>
      <section className="border-b border-stone-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-medium text-amber-800">Thông tin pháp lý &amp; Liên hệ chính thức</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {COMPANY_INFO.legalName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Mã số thuế: <span className="font-mono font-semibold text-slate-900">{COMPANY_INFO.taxId}</span> · Đại diện pháp luật: {COMPANY_INFO.legalRepresentative}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <MapPin className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Văn phòng TP. Hồ Chí Minh</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{COMPANY_INFO.address}</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Phone className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Hotline / Zalo hỗ trợ</span>
              </div>
              <p className="mt-2 font-mono text-sm font-bold text-slate-900">{COMPANY_INFO.hotline}</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Mail className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Email đồng hành</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900">{COMPANY_INFO.email}</p>
            </div>
          </div>
        </div>
      </section>

      <CoachingAndFaqSection />
    </div>
  );
}
