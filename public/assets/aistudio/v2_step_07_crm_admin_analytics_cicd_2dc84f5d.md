# Bước 7 (v2.0): Module `crm`, `community` (Hỏi Đáp), Admin Dashboard & Bộ Test Vitest

Dán nguyên văn đoạn prompt cuối cùng này vào **Google AI Studio**:

```markdown
Dựa trên toàn bộ hệ thống v2.0 từ Bước 1 đến Bước 6, hãy thực hiện **Bước 7 (v2.0): Hoàn thiện Module `crm`, Module `community` (thay thế FluentCommunity), Giao diện Admin Dashboard (`/admin`) và Bộ Unit Test Vitest**.

### Yêu cầu triển khai chi tiết:

1. **Module `src/server/modules/community/` (Clean Architecture 4 lớp)**
   - Thay thế hoàn toàn `fluent-community` của WordPress cũ:
     - Học viên đã đăng nhập (`requireAuth`) có thể đăng câu hỏi/bài thực hành kèm file đính kèm R2 (`POST /api/community/threads`) và bình luận (`POST /api/community/threads/:id/comments`).
     - Nếu người trả lời có `role === 'admin' | 'instructor'`, tự động gắn cờ `isInstructorReply = 1` để hiển thị huy hiệu **"Phản hồi từ Chuyên gia Nguyễn Duy Linh"**.
     - Gắn tab **Cộng đồng hỏi đáp** vào `StudentPortalPage.tsx`.

2. **Module `src/server/modules/crm/` (Clean Architecture 4 lớp)**
   - `domain/lead.entity.ts`: Pipeline `'new' | 'contacted' | 'scheduled' | 'closed'`.
   - `application/use-cases.ts`:
     - `SubmitCoachingLeadUseCase`: Verify Turnstile -> lưu D1 `coaching_leads` -> đẩy `SEND_TELEGRAM_ALERT` vào `NOTIFICATION_QUEUE`.
     - `AdminManualApproveOrderUseCase`: Duyệt tay đơn hàng chuyển khoản đang `pending` -> thông báo `OrderRoomDO` + phát `OrderPaidEvent` để mở khóa học & gửi Email/Zalo ZNS.
     - `QueryFunnelAnalyticsUseCase`: Truy vấn Cloudflare **Workers Analytics Engine SQL API** để tổng hợp số lượt xem khóa học, tạo mã QR, tỷ lệ thanh toán thành công và số câu hỏi AI theo 7/30 ngày gần nhất.
   - `presentation/crm.routes.ts`: `POST /api/crm/coaching-leads` (Public) và các route `/api/admin/*` (`requireAuth` + `requireRole('admin', 'instructor')`).

3. **Giao diện Admin Dashboard (`src/client/pages/admin/`)**
   - Gắn `noindex, nofollow` và route guard kiểm tra quyền `admin` / `instructor`.
   - 5 tab quản trị tiếng Việt:
     - **Analytics Phễu:** Biểu đồ chuyển đổi thực tế từ Analytics Engine (không bị AdBlock sai số).
     - **Đơn hàng VietQR:** Lọc trạng thái, xem chi tiết `vatInvoiceJson` để xuất hóa đơn VAT, nút **"Duyệt kích hoạt thủ công"**.
     - **CRM Coaching 1-1 / 1-4:** Quản lý lead theo pipeline 4 trạng thái.
     - **CMS & AI Studio:** Soạn thảo bài viết E-E-A-T Nguyễn Duy Linh, upload ảnh R2, quản lý Redirect 301, và công cụ **"Tạo bài SEO từ Transcript YouTube"** (`/api/admin/ai/draft-from-transcript`) + **"Nạp tài liệu vào AI Vectorize"** (`/api/admin/ai/index-doc`).
     - **Khóa học & Cộng đồng:** Sửa học phí, thời hạn, link nhóm Zalo và ghim/đánh dấu đã giải đáp cho các câu hỏi trong `community`.

4. **Bộ Unit Test `vitest` (`tests/unit/`)**
   - Viết test chạy độc lập (mock Repositories, Queue, Vectorize, EventBus):
     - `tests/unit/orders.usecase.test.ts`: Test tạo VietQR, test SePay Webhook idempotency, test từ chối chuyển thiếu tiền, test thông báo `OrderRoomDO`.
     - `tests/unit/enrollment.entity.test.ts`: Test `calculateExpiryDate` cộng dồn ngày gia hạn.
     - `tests/unit/auth.usecase.test.ts`: Test OTP 6 số, khóa sau 5 lần sai, rate limiting.
     - `tests/unit/cms.entity.test.ts`: Test `generateSeoSlug`, `buildArticleJsonLd` (Nguyễn Duy Linh).
     - `tests/unit/ai-advisor.usecase.test.ts`: Test `chunkMarkdownText` và luồng RAG gợi ý đúng khóa học.

### Ràng buộc đầu ra:
- Xuất đầy đủ code từng tệp, strict TypeScript (không `any`), đảm bảo `npm run typecheck && npm run test && npm run build` pass 100% trong GitHub Actions.
```
