# Bước 6 (v2.0): Frontend Đa Nền Tảng (Web Edge + PWA Offline + VietQR WebSocket + AI Chat)

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Dựa trên toàn bộ API v2.0 từ Bước 1 đến Bước 5, hãy thực hiện **Bước 6 (v2.0): Xây dựng Frontend React + Vite + Tailwind CSS + PWA** cho nền tảng Nâng Tầm Bán Lẻ.

### Yêu cầu triển khai chi tiết dưới `src/client/` và `public/`:

1. **Cấu hình PWA (`public/manifest.webmanifest` & Service Worker)**
   - Cho phép chủ chuỗi cài đặt Cổng Học viên lên màn hình chính iOS/Android ("Nâng Tầm Bán Lẻ").
   - Cache App Shell và các file PDF/Checklist/Template đã tải từ R2 để học viên xem offline ngay tại cửa hàng.

2. **Layout & Trang Public (`MainLayout.tsx`, `HomePage.tsx`, `ContactPage.tsx`, `BlogPage.tsx`, `PostDetailPage.tsx`)**
   - Header đồng bộ đủ tất cả khóa học + Sách + Coaching 1-1 + Kiến thức + Quà tặng + Đăng nhập.
   - Footer chuẩn pháp lý: MST `0318567520`, Đại diện Tô Thị Thu Hường, Địa chỉ `343 Phạm Ngũ Lão, P. Bến Thành, TP.HCM`, Hotline `0909982345`, Email `donghanh@nangtambanle.com`.
   - Trang chủ: Hero 1 block duy nhất (không lặp DOM, thống nhất "hơn 21 năm"), 15 logo thương hiệu với `alt` thật (`aria-hidden="true"` cho bản sao marquee), 3 trụ cột CX/Hàng hóa/Vận hành, Bảng so sánh 4 tầng khóa học (`CourseComparisonMatrix.tsx`), Testimonial thật.
   - Trang Liên hệ: Đầy đủ 4 câu hỏi FAQ hoàn chỉnh (không có text giữ chỗ).

3. **Checkout VietQR Real-time qua WebSocket (`CourseDetailPage.tsx`, `CheckoutVietQR.tsx`, `ThankYouPage.tsx`)**
   - Form đăng ký 100% tiếng Việt (KHÔNG có Shipping Address), có checkbox xuất hóa đơn VAT doanh nghiệp + Cloudflare Turnstile.
   - Mở kết nối **WebSocket** tới `/api/orders/:orderCode/ws` (tự fallback sang polling `/status` nếu trình duyệt chặn WS). Ngay khi nhận sự kiện `ORDER_PAID`, phát âm thanh nhẹ/confetti và chuyển sang `/cam-on-dang-ky?code=...`.
   - `ThankYouPage.tsx`: Gắn `noindex, nofollow`, hướng dẫn 3 bước kích hoạt + link Zalo, trích dẫn thật từ Masuko Yosuke, Sử Duy Bin, Nguyễn Hải Ninh (tuyệt đối không có *Lorem Ipsum*).

4. **AI Retail Advisor Widget (`src/client/components/ai/RetailAdvisorWidget.tsx`)**
   - Nút chat nổi ở góc màn hình ("Hỏi Trợ lý Bán Lẻ AI").
   - Cho phép chọn nhanh quy mô cửa hàng (1–2, 3–19+, 20+) và nhập câu hỏi -> gọi `POST /api/ai/ask` -> hiển thị câu trả lời kèm thẻ gợi ý khóa học và nút mở thẳng Checkout VietQR.

5. **Cổng Học Viên PWA (`LoginPage.tsx`, `StudentPortalPage.tsx`)**
   - Đăng nhập bằng OTP 6 số hoặc Google OAuth.
   - Trình phát video Stream (hiển thị watermark mờ Email/SĐT học viên), tải tài liệu offline, lưu tiến độ xem bài và nút tham gia nhóm Zalo lớp học.

### Ràng buộc:
- Dùng TypeScript strict (import DTO từ `src/shared/contracts/`), không dùng `any`, tối ưu Mobile-first.
```
