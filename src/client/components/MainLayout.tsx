import { useState, type ReactNode } from 'react';
import { LogOut, Menu, Shield, UserCheck, X } from 'lucide-react';
import { COMPANY_INFO, FOUNDER_PROFILE } from '../../shared/constants/company';
import { useAuth } from '../app/AuthContext';
import { useRouter } from '../app/Router';
import { OfflineIndicator } from './pwa/OfflineIndicator';
import { PWAInstallButton } from './pwa/PWAInstallButton';

interface MainLayoutProps {
  children: ReactNode;
  onQuickCheckoutFeatured?: () => void;
}

const DESKTOP_NAV_LINKS = [
  { path: '/khoa-hoc', label: 'Khóa học' },
  { path: '/sach', label: 'Sách CX' },
  { path: '/coaching', label: 'Coaching 1-1' },
  { path: '/kien-thuc', label: 'Kiến thức' },
  { path: '/qua-tang', label: 'Quà tặng' },
] as const;

const MOBILE_NAV_LINKS = [
  ...DESKTOP_NAV_LINKS,
  { path: '/lien-he', label: 'Liên hệ' },
] as const;

export function MainLayout({ children }: MainLayoutProps) {
  const { pathname, navigate } = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'instructor';

  function handleNav(to: string) {
    setMobileMenuOpen(false);
    navigate(to);
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <OfflineIndicator />

      <header className="sticky top-0 z-40 border-b border-stone-200 bg-stone-50/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
          >
            {COMPANY_INFO.brandName}
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {DESKTOP_NAV_LINKS.map((item) => {
              const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 ${
                    active ? 'font-semibold text-amber-800 underline' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/admin');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-100 whitespace-nowrap shrink-0"
              >
                <Shield className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                <span>Quản trị</span>
              </a>
            )}

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <a
                  href="/community"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/community');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <UserCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Cổng học viên</span>
                </a>
                <button
                  type="button"
                  aria-label="Đăng xuất"
                  onClick={() => void logout()}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-600 hover:bg-stone-100 hover:text-slate-900 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <a
                href="/dang-nhap"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/dang-nhap');
                }}
                className="hidden sm:inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Đăng nhập học viên
              </a>
            )}

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-800 lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Menu di động"
            className="border-t border-stone-200 bg-white px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {MOBILE_NAV_LINKS.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-stone-100"
                >
                  {item.label}
                </a>
              ))}

              <div className="mt-2 flex flex-col gap-2 border-t border-stone-200 pt-3">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNav('/community')}
                      className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                    >
                      Vào Cổng học viên ({user.fullName})
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleNav('/admin')}
                        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 cursor-pointer"
                      >
                        Bảng điều khiển Quản trị
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void logout();
                      }}
                      className="w-full rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-stone-100 cursor-pointer"
                    >
                      Đăng xuất tài khoản
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleNav('/dang-nhap')}
                    className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    Đăng nhập / Cổng học viên
                  </button>
                )}
                <div className="pt-1">
                  <PWAInstallButton />
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-slate-900 py-12 text-stone-300">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-display text-lg font-bold text-white">{COMPANY_INFO.legalName}</p>
              <p className="mt-2 text-sm text-stone-400">
                Mã số thuế: <span className="font-mono text-stone-200">{COMPANY_INFO.taxId}</span> · Đại diện pháp luật: {COMPANY_INFO.legalRepresentative}
              </p>
              <p className="mt-2 text-sm text-stone-400">Địa chỉ: {COMPANY_INFO.address}</p>
              <div className="mt-4">
                <PWAInstallButton compact />
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold text-white">Điều hướng &amp; Hỗ trợ</p>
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
                <li>
                  <a
                    href="/qua-tang"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/qua-tang');
                    }}
                    className="text-stone-200 hover:text-white"
                  >
                    Tài liệu &amp; Checklist miễn phí
                  </a>
                </li>
                <li>
                  <a
                    href="/lien-he"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/lien-he');
                    }}
                    className="text-stone-200 hover:text-white"
                  >
                    Liên hệ &amp; Tư vấn 1-1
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
                    href="/kien-thuc"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/kien-thuc');
                    }}
                    className="text-stone-200 hover:text-white"
                  >
                    Thư viện Kiến thức &amp; Case Study
                  </a>
                </li>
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
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. Toàn bộ nội dung và chương trình đào tạo được hợp nhất trên nền tảng Nâng Tầm Bán Lẻ.
          </div>
        </div>
      </footer>
    </div>
  );
}
