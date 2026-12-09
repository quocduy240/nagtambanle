import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWA';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { canInstall, isInstalled, isIos, showIosGuide, setShowIosGuide, triggerInstall } =
    usePWAInstall();

  if (isInstalled || !canInstall) {
    return null;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={triggerInstall}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white font-semibold text-slate-800 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
        }`}
      >
        {isIos ? (
          <Smartphone className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
        )}
        <span>Cài app học viên</span>
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-label="Hướng dẫn cài đặt ứng dụng trên iOS"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-stone-200 bg-white p-4 text-xs leading-relaxed text-slate-700 shadow-lg"
        >
          <button
            type="button"
            aria-label="Đóng hướng dẫn cài đặt"
            onClick={() => setShowIosGuide(false)}
            className="absolute right-2.5 top-2.5 rounded p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <p className="font-display font-bold text-slate-900">Cài lên màn hình chính iPhone/iPad</p>
          <p className="mt-1.5">
            Chạm nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari, sau đó chọn{' '}
            <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong> để mở nhanh tài liệu SOP ngay tại cửa hàng.
          </p>
        </div>
      )}
    </div>
  );
}
