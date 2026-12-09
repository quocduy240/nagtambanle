import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWA';

export function OfflineIndicator() {
  const online = useOnlineStatus();

  if (online) {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-950"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 text-amber-800" aria-hidden="true" />
        Đang ngoại tuyến — Bạn vẫn có thể xem các bộ Checklist &amp; SOP đã lưu offline tại cửa hàng.
      </span>
    </div>
  );
}
