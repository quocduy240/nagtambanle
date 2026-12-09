# Master Plan v2.0 (Nâng Cấp Đột Phá Đa Nền Tảng) — Nâng Tầm Bán Lẻ

Bản nâng cấp v2.0 chuyển đổi hệ thống từ một webapp tiêu chuẩn sang **nền tảng Edge-Native tích hợp AI, Real-time WebSocket, Edge SSR, PWA và Đa kênh Zalo/Email**, tận dụng trọn vẹn hệ sinh thái **Cloudflare 2026** (Workers, D1, R2, KV, Durable Objects, Queues, Workflows, Vectorize, Stream, Analytics Engine).

---

## 1. Bảng So Sánh Nâng Cấp: Bản v1.0 vs. Bản v2.0 Đột Phá

| Hạng mục | Bản v1.0 (Tiêu chuẩn) | Bản v2.0 (Đột phá & Đa nền tảng) | Giá trị mang lại |
| :--- | :--- | :--- | :--- |
| **Rendering & SEO** | React SPA (`single-page-application`) | **Edge SSR (Astro / React Router v7 + Hono)** + Cloudflare Images (AVIF/WebP) | Zalo/Facebook preview chuẩn đẹp ngay lập tức; Core Web Vitals 98–100 điểm |
| **Thanh toán VietQR** | Polling API mỗi 3 giây | **Cloudflare Durable Objects + WebSocket / SSE** | Báo thanh toán thành công **tức thì (< 50ms)**, bỏ hoàn toàn request polling thừa |
| **Tư vấn & Chốt đơn** | Đọc bảng so sánh tĩnh | **AI Retail Advisor (Cloudflare Vectorize + Gemini API)** học từ sách, Case Study & 147 video YouTube | Tư vấn bài toán chuỗi 24/7 và gợi ý đúng khóa học theo quy mô cửa hàng |
| **Sản xuất Content SEO** | Admin tự viết bài thủ công | **Cloudflare Workflows (AI Content Pipeline)** tự bóc transcript YouTube `@NangTamBanLe` -> nháp bài SEO | Tăng tốc xuất bản Case Study gốc chuẩn E-E-A-T gấp 5 lần |
| **Đa nền tảng (Mobile)** | Chỉ xem trên trình duyệt web | **PWA Offline-ready** (tải Checklist/SOP xem tại cửa hàng) + **Zalo ZNS / Telegram Alert** qua **Cloudflare Queues** | Chạm đúng thói quen dùng Zalo & di động của chủ chuỗi Việt Nam |
| **Bảo mật Video & Đo lường** | R2/Stream cơ bản + GA4 | **Stream Signed Token + Watermark động (Email/SĐT)** + **Workers Analytics Engine** | Chống quay lậu khóa học; đo phễu chuyển đổi chính xác không bị AdBlock chặn |

---

## 2. Kiến Trúc Đột Phá Trên Cloudflare Edge

```text
                       ┌───────────────────────────────────────┐
                       │   Đa kênh tiếp cận (Multi-Platform)   │
                       │  Web Edge SSR │ PWA Mobile │ Zalo ZNS │
                       └───────────────────┬───────────────────┘
                                           ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE EDGE (Workers + Hono Gateway)                 │
│  ┌──────────────┐  ┌────────────────────┐  ┌──────────────────────────────┐  │
│  │ Edge SSR &   │  │ Modular Monolith   │  │ AI Retail Advisor (RAG)      │  │
│  │ Image Resize │  │ auth·cms·courses   │  │ Vectorize + Gemini/WorkersAI │  │
│  └──────────────┘  │ orders·crm·comm.   │  └──────────────────────────────┘  │
└─────────┬────────────────────┬───────────────────────────┬───────────────────┘
          │                    │                           │
          ▼                    ▼                           ▼
┌──────────────────┐  ┌──────────────────┐       ┌─────────────────────────────┐
│ D1 (16+ bảng)    │  │ Durable Objects  │       │ Cloudflare Queues & Cron    │
│ R2 (PDF/WebP)    │  │ (OrderRoomDO)    │       │ -> Resend Email             │
│ KV (Cache/OTP)   │  │ WebSocket VietQR │       │ -> Zalo ZNS / Telegram Bot  │
│ Stream (Video)   │  │ Push < 50ms      │       │ -> Nhắc gia hạn trước 7 ngày│
└──────────────────┘  └──────────────────┘       └─────────────────────────────┘
```

---

## 3. Các Nâng Cấp Kỹ Thuật Cốt Lõi Cần Bổ Sung Vào `wrangler.toml` & Code

### 3.1. Bổ sung Bindings mới vào `wrangler.toml`
- **`[[durable_objects.bindings]]` (`ORDER_ROOM`):** Mỗi mã đơn `NTBL...` mở 1 WebSocket/SSE room. Khi SePay Webhook gọi vào Worker, Worker gọi `ORDER_ROOM.get(id).notifyPaid()` để đẩy sự kiện tức thì ra màn hình QR của khách.
- **`[[queues.producers]]` & `[[queues.consumers]]` (`NOTIFICATION_QUEUE`):** Tách việc gửi Email (Resend), Zalo ZNS, Telegram Alert và đồng bộ CRM ra hàng đợi bất đồng bộ, đảm bảo API và Webhook luôn phản hồi dưới 50ms và tự động retry khi bên thứ 3 lỗi mạng.
- **`[[vectorize]]` (`RETAIL_KNOWLEDGE_INDEX`):** Lưu vector embedding từ cuốn sách *Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng*, các Case Study (Nha Khoa Kim, TGDĐ) và transcript YouTube `@NangTamBanLe` để phục vụ AI Retail Advisor.
- **`[[analytics_engine_datasets]]` (`FUNNEL_METRICS`):** Ghi nhận sự kiện `view_course`, `generate_qr`, `order_paid`, `coaching_lead` ở phía server (không bị AdBlock chặn).
- **`[triggers]` (`crons = ["0 2 * * *"]`):** Chạy hằng ngày lúc 09:00 giờ Việt Nam (02:00 UTC) để nhắc học viên sắp hết hạn khóa học (còn 7 ngày) và đánh dấu `expired` cho đơn VietQR quá 30 phút.

### 3.2. Bổ sung Module Thứ 7: `src/server/modules/ai-advisor/`
- **Chức năng 1 — Trợ lý Cố vấn Bán lẻ 24/7 (Public Widget):** Khách hàng nhập quy mô cửa hàng và vấn đề đang gặp (ví dụ: *"Chuỗi F&B 4 điểm hay bị lệch tồn kho và nhân viên nghỉ nhiều"*). Hệ thống truy vấn **Vectorize** tìm tri thức thực chiến của chuyên gia Nguyễn Duy Linh -> gọi Gemini API / Workers AI trả lời súc tích kèm link bài Case Study và gợi ý chính xác khóa học phù hợp (kèm nút mở form VietQR ngay trong khung chat).
- **Chức năng 2 — AI Content Pipeline (Admin `/admin/ai-studio`):** Admin dán URL video YouTube mới từ `@NangTamBanLe` -> **Cloudflare Workflows** tự lấy transcript -> tạo bài viết Case Study chuẩn SEO (gắn sẵn `seoTitle`, `seoDescription`, JSON-LD tác giả Nguyễn Duy Linh) lưu ở trạng thái `draft` trong D1.

---

## 4. Lộ Trình 7 Bước Thực Thi Nâng Cấp Trong Google AI Studio

| Bước | Tên giai đoạn | Đầu ra cụ thể | Điểm nâng cấp so với v1.0 |
| :--- | :--- | :--- | :--- |
| **Bước 1** | **Lõi Dự án, Edge SSR & D1 Schema** | `wrangler.toml` (full bindings), Drizzle Schema, `EventBus`, `AppError`, Edge SSR router (Astro/React Router v7 + Hono) | Render SSR tại Edge cho toàn bộ trang SEO Public (thay SPA thuần) |
| **Bước 2** | **Module `auth` (Zero-Trust)** | Google OAuth + OTP 6 số (SHA-256 trên KV) + `jose` JWT + Turnstile + RBAC | Bảo vệ đa tầng bằng Turnstile & Rate Limit tại Edge |
| **Bước 3** | **Module `orders` (DO Real-time) & `courses`** | `OrderRoomDO` (WebSocket/SSE), SePay Webhook idempotent, `NotificationQueue`, Stream Signed URL + Watermark | Bỏ polling 3s; đẩy thông báo thanh toán < 50ms + chống quay lậu video |
| **Bước 4** | **Module `cms`, SEO & Cloudflare Images** | Blog E-E-A-T Nguyễn Duy Linh, `sitemap.xml`, `robots.txt`, Redirect 301 KV, `/cdn-cgi/image` AVIF/WebP | Tự động tối ưu ảnh đa kích thước theo thiết bị di động |
| **Bước 5** | **Module `ai-advisor` (RAG + Workflows)** | Pipeline nạp Vectorize + Chat Widget cố vấn bán lẻ + Tool chuyển video YouTube thành bài SEO nháp | Biến kho video YouTube thành cỗ máy kéo traffic SEO và chốt đơn tự động |
| **Bước 6** | **Frontend Đa Nền Tảng (Web + PWA)** | Trang chủ theo quy mô chuỗi, Bảng so sánh 4 tầng, Checkout QR WebSocket, Student Portal PWA offline | Học viên cài đặt web như app trên điện thoại, tải SOP/Checklist dùng offline |
| **Bước 7** | **CRM, Admin Analytics & CI/CD** | `/admin` (Đơn hàng, CRM Coaching, AI Drafts, Analytics Engine Dashboard) + Vitest + GitHub Actions | Đo lường phễu chuẩn xác không phụ thuộc GA4, tự động hóa nhắc gia hạn qua Cron |

---

## 5. Checklist Hành Động Ngay Để Khởi Động Bản v2.0

1. **Chuẩn bị tài nguyên Cloudflare:** Tạo thêm `NOTIFICATION_QUEUE`, `RETAIL_KNOWLEDGE_INDEX` (Vectorize) và kích hoạt **Cloudflare Stream / Images** trên dashboard Cloudflare.
2. **Nạp dữ liệu tri thức cho AI:** Xuất file text/markdown các bài Case Study hiện có và transcript 10–15 video nổi bật nhất trên kênh `@NangTamBanLe` để nạp vào Vectorize ngay ở Bước 5.
3. **Cập nhật System Instructions cho AI Studio:** Bổ sung quy tắc dùng **Durable Objects (WebSocket)** cho thanh toán, **Cloudflare Queues** cho tác vụ gửi Email/Zalo nền, và **Edge SSR** cho các route Public SEO.
