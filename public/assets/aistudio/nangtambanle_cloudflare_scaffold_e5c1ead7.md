# Bộ Khung Hạ Tầng Modular Monolith — Nâng Tầm Bán Lẻ (Cloudflare Workers)

Tài liệu này cung cấp bộ khung thư mục và các tệp cấu hình chuẩn **Fullstack + DevOps + Clean Architecture + Modular Monolith**, tối ưu để phát triển trong **Google AI Studio** và triển khai trọn gói lên **Cloudflare Workers (Static Assets + Hono API + D1 + R2 + KV)**.

---

## 1. Cấu Trúc Thư Mục Modular Monolith + Clean Architecture

```text
nangtambanle-platform/
├── .github/
│   └── workflows/
│       └── deploy.yml                # CI/CD: Typecheck -> Test -> D1 Migrate -> Deploy
├── drizzle/
│   └── migrations/                   # Các file SQL migration sinh tự động từ Drizzle
├── src/
│   ├── shared/                       # Dùng chung cho cả Frontend & Backend (Single Source of Truth)
│   │   ├── contracts/                # Zod DTOs (OrderRequest, CourseFilter, AuthPayload...)
│   │   └── constants/                # Enum trạng thái đơn hàng, tier khóa học, MST pháp lý
│   │
│   ├── client/                       # Frontend React + Vite + Tailwind CSS
│   │   ├── app/                      # Router, Providers (TanStack Query), Layouts
│   │   ├── components/               # UI kit (Shadcn/UI), Bảng so sánh khóa học, VietQR Modal
│   │   ├── pages/
│   │   │   ├── public/               # Home, CourseDetail, Blog, Book, Contact (FAQ), ThankYou
│   │   │   ├── student/              # MyCourses, VideoPlayer, CommunityForum
│   │   │   └── admin/                # CMS Editor, CourseManager, OrderVietQR, CRM Pipeline
│   │   └── main.tsx
│   │
│   └── server/                       # Backend Hono chạy trên Cloudflare Workers
│       ├── index.ts                  # Entry point: Mount Hono routes + Event Bus + Static Assets
│       ├── shared/
│       │   ├── db/
│       │   │   ├── schema.ts         # Drizzle ORM Schema (khớp với D1 SQL)
│       │   │   └── client.ts         # Khởi tạo Drizzle từ env.DB
│       │   ├── events/
│       │   │   └── event-bus.ts      # In-memory Domain Event Bus (OrderPaidEvent -> Enroll + CRM)
│       │   ├── middleware/
│       │   │   ├── auth.ts           # Verify JWT (Jose) & phân quyền RBAC
│       │   │   ├── turnstile.ts      # Xác thực Cloudflare Turnstile chống spam form
│       │   │   └── redirects.ts      # Xử lý 301 Redirect từ URL cũ (go.nangtambanle.com, vanhanhchuoi)
│       │   └── errors/
│       │       └── app-error.ts
│       │
│       └── modules/                  # 6 Module nghiệp vụ độc lập (Clean Architecture 4 lớp)
│           ├── auth/                 # Đăng nhập, JWT, Magic Link / Google OAuth
│           ├── cms/                  # Blog, Case Study, Categories, Redirects, SEO Meta
│           ├── courses/              # Khóa học, Modules, Lessons, Lead Magnets, Enrollments
│           │   ├── domain/           # Entities & Business Rules (tính hạn sử dụng 365/730 ngày)
│           │   ├── application/      # Use Cases (ActivateEnrollmentUseCase...) & Repository Ports
│           │   ├── infrastructure/   # D1 Drizzle Repository, R2 Signed URL / Stream Adapter
│           │   └── presentation/     # Hono Router (/api/courses/*)
│           ├── orders/               # Tạo đơn VietQR, SePay/Casso Webhook (Idempotency)
│           ├── crm/                  # Quản lý Lead Coaching 1-1, Pipeline CSKH, Sync Email
│           └── community/            # Diễn đàn hỏi đáp kín & bình luận giảng viên
│
├── drizzle.config.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── wrangler.toml
```

---

## 2. File Cấu Hình `wrangler.toml` (Staging & Production)

Lưu ý: Trước khi deploy lần đầu, chạy lệnh `npx wrangler d1 create ...` và `npx wrangler kv namespace create ...` để lấy ID điền vào các trường `<..._ID>`. Các khóa bí mật (`JWT_SECRET`, `SEPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) nạp qua lệnh `npx wrangler secret put <KEY> --env staging|production`.

```toml
name = "nangtambanle-platform"
main = "src/server/index.ts"
compatibility_date = "2026-12-01"
compatibility_flags = ["nodejs_compat"]

# Phục vụ Frontend build tĩnh (Vite) trực tiếp từ Cloudflare Workers
[assets]
directory = "./dist/client"
binding = "ASSETS"
not_found_handling = "single-page-application"

# ============================================================================
# MÔI TRƯỜNG STAGING (Branch: staging)
# ============================================================================
[env.staging]
name = "nangtambanle-staging"
routes = [
  { pattern = "staging.nangtambanle.com", custom_domain = true }
]

[env.staging.vars]
ENVIRONMENT = "staging"
APP_URL = "https://staging.nangtambanle.com"
BANK_BIN = "970415" # Mã BIN ngân hàng VietQR (ví dụ VietinBank/MB/VCB)
BANK_ACCOUNT_NO = "STAGING_ACCOUNT_NO"
BANK_ACCOUNT_NAME = "CONG TY TNHH TU VAN NANG TAM BAN LE"

[[env.staging.d1_databases]]
binding = "DB"
database_name = "nangtambanle-db-staging"
database_id = "<STAGING_D1_DATABASE_ID>"
migrations_dir = "drizzle/migrations"

[[env.staging.r2_buckets]]
binding = "STORAGE"
bucket_name = "nangtambanle-assets-staging"

[[env.staging.kv_namespaces]]
binding = "CACHE_KV"
id = "<STAGING_KV_NAMESPACE_ID>"

# ============================================================================
# MÔI TRƯỜNG PRODUCTION (Branch: main)
# ============================================================================
[env.production]
name = "nangtambanle-production"
routes = [
  { pattern = "nangtambanle.com", custom_domain = true },
  { pattern = "www.nangtambanle.com", custom_domain = true }
]

[env.production.vars]
ENVIRONMENT = "production"
APP_URL = "https://nangtambanle.com"
BANK_BIN = "970415"
BANK_ACCOUNT_NO = "<PROD_BANK_ACCOUNT_NO>"
BANK_ACCOUNT_NAME = "CONG TY TNHH TU VAN NANG TAM BAN LE"

[[env.production.d1_databases]]
binding = "DB"
database_name = "nangtambanle-db-prod"
database_id = "<PROD_D1_DATABASE_ID>"
migrations_dir = "drizzle/migrations"

[[env.production.r2_buckets]]
binding = "STORAGE"
bucket_name = "nangtambanle-assets-prod"

[[env.production.kv_namespaces]]
binding = "CACHE_KV"
id = "<PROD_KV_NAMESPACE_ID>"
```

---

## 3. File `package.json`

```json
{
  "name": "nangtambanle-platform",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite build && wrangler dev --env staging",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "db:generate": "drizzle-kit generate",
    "db:migrate:local": "wrangler d1 migrations apply DB --local --env staging",
    "db:migrate:staging": "wrangler d1 migrations apply DB --remote --env staging",
    "db:migrate:prod": "wrangler d1 migrations apply DB --remote --env production",
    "deploy:staging": "npm run build && wrangler deploy --env staging",
    "deploy:prod": "npm run build && wrangler deploy --env production"
  },
  "dependencies": {
    "drizzle-orm": "^0.38.0",
    "hono": "^4.7.0",
    "jose": "^5.9.6",
    "lucide-react": "^0.475.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@cloudflare/vite-plugin": "^0.1.0",
    "@cloudflare/workers-types": "^4.20250214.0",
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "drizzle-kit": "^0.30.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vitest": "^3.0.5",
    "wrangler": "^3.109.0"
  }
}
```

---

## 4. Workflow CI/CD `.github/workflows/deploy.yml`

Cấu hình `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` trong **GitHub Repository Settings -> Secrets and variables -> Actions**.

```yaml
name: Build, Migrate & Deploy to Cloudflare Workers

on:
  push:
    branches:
      - staging
      - main
  pull_request:
    branches:
      - main

jobs:
  verify:
    name: Typecheck & Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run typecheck
      - run: npm run test
      - run: npm run build

  deploy-staging:
    name: Deploy to Staging
    needs: verify
    if: github.ref == 'refs/heads/staging' && github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - name: Apply D1 Migrations (Staging)
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: d1 migrations apply DB --remote --env staging
      - name: Deploy Worker (Staging)
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --env staging

  deploy-production:
    name: Deploy to Production
    needs: verify
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - name: Apply D1 Migrations (Production)
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: d1 migrations apply DB --remote --env production
      - name: Deploy Worker (Production)
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --env production
```
