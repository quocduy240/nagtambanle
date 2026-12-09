# Bước 2 (v2.0): Module `auth` Zero-Trust (OTP Email + Google OAuth + JWT + Turnstile)

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Dựa trên lõi dự án ở Bước 1 (v2.0), hãy thực hiện **Bước 2 (v2.0): Xây dựng Module `auth` Zero-Trust** tuân thủ Clean Architecture 4 lớp.

### Yêu cầu triển khai dưới `src/server/modules/auth/`:

1. **`domain/auth.entity.ts`**
   - `AuthUser` (`id`, `email`, `fullName`, `role`: `'admin' | 'instructor' | 'student'`).
   - Pure helpers: `generateSixDigitOtp()` bằng `crypto.getRandomValues`, `normalizeEmail()`.

2. **`application/ports.ts` & `application/use-cases.ts`**
   - `AuthRepository` port: `findUserByEmail`, `upsertStudentByEmail`, `findUserById`.
   - `OtpStore` port: `saveOtp(email, otpHash, ttlSeconds)`, `verifyAndConsumeOtp(email, otpHash)` (tối đa 5 lần nhập sai trong 5 phút).
   - `RateLimiter` port: `checkLimit(key, maxRequests, windowSeconds)` chống spam OTP theo IP & Email trên `CACHE_KV`.
   - `NotificationDispatcher` port: đẩy job `SEND_OTP_EMAIL` vào `NOTIFICATION_QUEUE` (không block response).
   - `TokenService` port: `signAccessToken(user)` & `verifyAccessToken(token)`.
   - 3 Use Cases: `RequestEmailOtpUseCase`, `VerifyEmailOtpUseCase`, `GoogleOAuthCallbackUseCase`.

3. **`infrastructure/`**
   - `d1-auth.repository.ts` (Drizzle ORM trên `users`).
   - `kv-otp.store.ts` & `kv-rate-limiter.ts` (trên `CACHE_KV`).
   - `queue-notification.dispatcher.ts` (đẩy vào `NOTIFICATION_QUEUE` + consumer gọi `https://api.resend.com/emails`).
   - `jose-token.service.ts` (JWT HS256, hạn 7 ngày).

4. **`presentation/auth.routes.ts` & `src/server/shared/middleware/auth.ts`**
   - Routes `/api/auth`:
     - `POST /otp/request`: Kiểm tra **Cloudflare Turnstile** + `RateLimiter` -> gửi OTP qua Queue.
     - `POST /otp/verify`: Verify OTP -> set cookie `ntbl_session` (`HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`).
     - `GET /google` & `GET /google/callback`: OAuth2 Google kèm `state` CSRF lưu trên `CACHE_KV`.
     - `GET /me` & `POST /logout`.
   - Middleware `requireAuth` và `requireRole(...roles)` tại `src/server/shared/middleware/auth.ts`.
   - Mount `/api/auth` vào `src/server/index.ts`.

### Ràng buộc:
- Xuất đầy đủ code từng tệp, strict TypeScript (không `any`), thông báo lỗi tiếng Việt.
```
