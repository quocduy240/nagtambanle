# Bước 1 (v2.0): Lõi Dự Án, Shared Contracts, Drizzle D1 Schema & Edge SSR Gateway

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Hãy thực hiện **Bước 1 (v2.0): Khởi tạo lõi dự án, Shared Contracts (Zod), Drizzle ORM Schema và Edge SSR Entry Point** cho hệ thống Nâng Tầm Bán Lẻ trên Cloudflare Workers.

### Yêu cầu sinh đầy đủ các tệp sau:

1. **`drizzle.config.ts`**
   - Cấu hình `dialect: 'sqlite'`, `driver: 'd1-http'`, `schema: './src/server/shared/db/schema.ts'`, `out: './drizzle/migrations'`.

2. **`src/shared/contracts/index.ts`** (Single Source of Truth cho cả Frontend & Backend)
   - Định nghĩa đầy đủ Zod schemas: `AuthContracts`, `OrderContracts` (có `vatInvoice` tùy chọn), `CourseContracts`, `CmsContracts`, `CrmContracts`, `CommunityContracts`, `AiAdvisorContracts`.

3. **`src/server/shared/db/schema.ts`**
   - Dùng `drizzle-orm/sqlite-core` ánh xạ đầy đủ 16 bảng từ thiết kế D1 (`users`, `authors`, `categories`, `posts`, `redirects`, `courses`, `courseModules`, `lessons`, `leadMagnets`, `orders`, `paymentWebhooks`, `enrollments`, `lessonProgress`, `communityThreads`, `communityComments`, `coachingLeads`).
   - Lưu ý bổ sung cột `vatInvoiceJson: text('vat_invoice_json')` vào bảng `orders` để lưu thông tin xuất hóa đơn VAT doanh nghiệp.
   - Bổ sung bảng `aiKnowledgeDocs` (`id`, `sourceType`: `'book' | 'case_study' | 'youtube'`, `sourceUrl`, `title`, `chunkCount`, `indexedAt`) phục vụ đồng bộ Cloudflare Vectorize.
   - Định nghĩa đầy đủ `.references`, `uniqueIndex` (`provider, bankTxnId` và `userId, courseId`), và `relations`.

4. **`src/server/shared/db/client.ts`** & **`src/server/shared/errors/app-error.ts`**
   - `createDb(d1: D1Database)` trả về Drizzle client type-safe.
   - `AppError` (`NotFoundError`, `UnauthorizedError`, `ValidationError`, `ConflictError`, `RateLimitError`) với thông báo tiếng Việt.

5. **`src/server/shared/events/event-bus.ts`** & **`src/server/shared/analytics/funnel-tracker.ts`**
   - `EventBus` cho các sự kiện nội bộ (`order.paid`, `lead.created`, `post.published`).
   - `FunnelTracker` ghi các sự kiện (`view_course`, `generate_qr`, `order_paid`, `ai_ask`) vào `FUNNEL_METRICS` (Cloudflare Workers Analytics Engine).

6. **`src/server/shared/queue/notification.types.ts`**
   - Định nghĩa message union type cho `NOTIFICATION_QUEUE`: `SEND_OTP_EMAIL`, `SEND_COURSE_ACTIVATED_EMAIL`, `SEND_ZALO_ZNS`, `SEND_TELEGRAM_ALERT`, `SYNC_EXPIRY_REMINDER`.

7. **`src/server/index.ts`**
   - Khởi tạo `Hono<{ Bindings: AppBindings }>` với đầy đủ Bindings v2.0 (`DB`, `STORAGE`, `CACHE_KV`, `ASSETS`, `ORDER_ROOM`, `NOTIFICATION_QUEUE`, `RETAIL_KNOWLEDGE_INDEX`, `FUNNEL_METRICS`, các Secrets).
   - Export `OrderRoomDO` class, `queue(batch, env)` consumer handler, và `scheduled(event, env, ctx)` cron handler.
   - Gắn middleware toàn cục: `logger()`, `secureHeaders()`, `cors()`, global `onError`, middleware `redirects` (từ `CACHE_KV`/D1).
   - Route `GET /api/health` kiểm tra D1 + KV.
   - Hỗ trợ Edge SSR injector cho các route SEO Public (`/`, `/khoa-hoc/*`, `/kien-thuc/*`, `/sach`) trước khi trả về `ASSETS` HTML, tự động chèn `<title>`, `<meta description>`, `<meta og:*>` và `<script type="application/ld+json">` từ D1/KV.

### Ràng buộc:
- Xuất đầy đủ code từng tệp, strict TypeScript (không `any`).
```
