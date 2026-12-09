# Bước 3 (v2.0): Module `orders` (Durable Objects WebSocket VietQR) & `courses` (Stream Watermark + Queue)

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Dựa trên Bước 1 và Bước 2 (v2.0), hãy thực hiện **Bước 3 (v2.0): Xây dựng Module `orders` (Thanh toán VietQR Real-time qua Durable Objects + SePay Webhook) và Module `courses` (Tự động mở khóa học + Cloudflare Stream Watermark + Zalo ZNS Queue)**.

### Yêu cầu triển khai chi tiết:

1. **Durable Object Real-time (`src/server/modules/orders/infrastructure/order-room.do.ts`)**
   - Class `OrderRoomDO` kế thừa `DurableObject`:
     - Chấp nhận kết nối WebSocket tại `/ws` từ trình duyệt đang mở màn hình mã QR (dùng Hibernation API `this.ctx.acceptWebSocket(ws)` để tiết kiệm chi phí).
     - Nhận lệnh nội bộ `POST /notify-paid` từ SePay Webhook handler -> broadcast JSON `{ event: 'ORDER_PAID', orderCode, redirectUrl: '/cam-on-dang-ky?code=' + orderCode }` tới mọi client đang kết nối trong phòng (< 50ms) và đóng socket gọn gàng.

2. **Module `orders` (`src/server/modules/orders/`)**
   - `domain/order.entity.ts`: `generateOrderCode()`, `buildVietQRUrl()`, `extractOrderCodeFromTransfer()`.
   - `application/use-cases.ts`:
     - `CreateVietQROrderUseCase`: Kiểm tra Turnstile -> tạo đơn `pending` (hạn 30 phút) -> ghi sự kiện `generate_qr` vào `FUNNEL_METRICS` -> trả về `qrUrl` & `wsUrl`.
     - `HandleSePayWebhookUseCase`: Kiểm tra `Authorization: Apikey <SEPAY_WEBHOOK_SECRET>` -> kiểm tra idempotency (`recordWebhookIfNew` với `onConflictDoNothing`) -> `markPaidIfPending` nguyên tử -> thông báo `OrderRoomDO` -> ghi `order_paid` vào `FUNNEL_METRICS` -> phát `OrderPaidEvent`.
   - `presentation/orders.routes.ts`: `POST /api/orders/vietqr`, `GET /api/orders/:orderCode/ws` (upgrade WebSocket tới `ORDER_ROOM`), `GET /api/orders/:orderCode/status` (fallback), `POST /api/orders/webhooks/sepay`.

3. **Module `courses` (`src/server/modules/courses/`)**
   - `domain/enrollment.entity.ts`: `calculateExpiryDate` (cộng dồn ngày nếu học viên gia hạn khóa còn hạn).
   - `application/use-cases.ts`:
     - `ListCoursesUseCase` & `GetCourseDetailUseCase`.
     - `ActivateEnrollmentOnOrderPaidHandler`: Lắng nghe `order.paid` -> tạo/cập nhật user & kích hoạt `enrollments` -> đẩy 3 job vào `NOTIFICATION_QUEUE`: `SEND_COURSE_ACTIVATED_EMAIL` (Resend), `SEND_ZALO_ZNS` (Zalo thông báo kích hoạt + link nhóm lớp), và `SEND_TELEGRAM_ALERT` (báo đơn mới cho CSKH).
     - `GetLessonPlaybackUseCase`: Kiểm tra `enrollment` còn hạn -> cấp R2 Signed URL cho PDF/Template và **Cloudflare Stream Signed Token** có gắn watermark email/SĐT học viên để chống quay lậu.
   - `presentation/courses.routes.ts`: `/api/courses` (Public) và `/api/my-courses` (Student qua `requireAuth`).

4. **Cron Job nhắc gia hạn (`scheduled` trong `src/server/index.ts`):**
   - Mỗi ngày lúc 02:00 UTC, đánh dấu `expired` cho các `orders` quá hạn 30 phút và đẩy `SYNC_EXPIRY_REMINDER` vào `NOTIFICATION_QUEUE` cho các `enrollments` còn đúng 7 ngày hết hạn.

### Ràng buộc:
- Xuất đầy đủ code từng tệp, strict TypeScript, không dùng `any`.
```
