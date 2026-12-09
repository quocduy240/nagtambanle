import { useState } from 'react';
import { ArrowRight, Building2, Compass } from 'lucide-react';
import { CLIENT_BRAND_LOGOS, FOUNDER_PROFILE } from '../../shared/constants/company';
import { useRouter } from '../app/Router';

interface HeroSectionProps {
  onSelectPrimaryAction: () => void;
  onJumpToDiagnostic?: () => void;
}

const PROOF_METRICS = [
  { value: '21+ năm', label: 'Điều hành thực chiến tại chuỗi bán lẻ' },
  { value: '15+ chuỗi', label: 'Hệ thống đầu ngành đã trực tiếp cố vấn' },
  { value: '7 lộ trình', label: 'Chuẩn hóa theo quy mô 1 đến 20+ cửa hàng' },
  { value: '24/7', label: 'Kích hoạt lớp học tự động qua VietQR' },
] as const;

export function HeroSection({ onSelectPrimaryAction, onJumpToDiagnostic }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const { navigate } = useRouter();

  return (
    <section className="border-b border-stone-200 bg-stone-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-amber-800">
                Học viện Vận hành Chuỗi Thực chiến · Chuyên gia {FOUNDER_PROFILE.name}
              </p>

              <h1
                className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                Chuẩn hóa vận hành chuỗi bán lẻ từ hơn {FOUNDER_PROFILE.experienceYears} năm điều hành thực chiến
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                Đồng hành cùng chủ doanh nghiệp SME tháo gỡ 5 nút thắt cốt lõi: thiếu chân dung khách hàng, sai sơ đồ tổ chức, lương thưởng mất cân bằng, công ca thiếu khoa học và yếu quản trị tồn kho — qua lộ trình 3 trụ cột thực chiến.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onSelectPrimaryAction}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                >
                  <span>Chọn lộ trình khóa học</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="/coaching"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/coaching');
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0"
                >
                  Đặt lịch Coaching 1-1
                </a>
              </div>

              {onJumpToDiagnostic && (
                <button
                  type="button"
                  onClick={onJumpToDiagnostic}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-amber-800 hover:underline underline-offset-4 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                  <span>Chẩn đoán nhanh 5 nút thắt chuỗi trong 30 giây →</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-stone-200 bg-slate-900">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/retail_executive_hero_1796821354639.jpg"
                  alt="Không gian tư vấn chiến lược vận hành chuỗi bán lẻ Nâng Tầm Bán Lẻ"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 p-8 text-center text-white">
                  <Building2 className="h-10 w-10 text-amber-400" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold">
                    Hệ thống Chuẩn hóa Vận hành Chuỗi Bán lẻ
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    Chuyên gia Nguyễn Duy Linh · Hơn 21 năm kinh nghiệm điều hành
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-5 text-white">
                <p className="text-xs font-medium text-amber-300">
                  Kinh nghiệm điều hành C-level trực tiếp
                </p>
                <p className="mt-1 text-sm font-medium leading-snug text-white">
                  Thế Giới Di Động · Điện Máy Xanh · The Coffee House · Pizza 4P&apos;s · Seedcom · Nha Khoa Kim
                </p>
              </div>
            </div>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-stone-200 pt-8 sm:grid-cols-4">
          {PROOF_METRICS.map((item) => (
            <div key={item.value} className="space-y-1">
              <dt className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {item.value}
              </dt>
              <dd className="text-xs leading-relaxed text-slate-600">{item.label}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-stone-200 pt-7">
          <p className="text-xs font-medium text-slate-500">
            Dấu ấn điều hành và cố vấn tại 15+ hệ thống bán lẻ &amp; dịch vụ hàng đầu
          </p>
          <ul
            aria-label="Danh sách 15 thương hiệu bán lẻ"
            className="mt-4 grid grid-cols-3 gap-x-6 gap-y-3 sm:grid-cols-5"
          >
            {CLIENT_BRAND_LOGOS.map((brand) => (
              <li
                key={brand.name}
                aria-label={brand.alt}
                className="text-sm font-semibold tracking-tight text-slate-700"
              >
                {brand.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
