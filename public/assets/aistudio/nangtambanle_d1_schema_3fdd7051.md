# Thiết Kế Schema SQL Cho Cloudflare D1 — Nâng Tầm Bán Lẻ

Tài liệu này định nghĩa cấu trúc cơ sở dữ liệu **Cloudflare D1 (SQLite)** thay thế đồng bộ cho cả **WordPress (MySQL + FluentCommunity + Yoast)** và **GoHighLevel (Funnel + Checkout)** trên một hạ tầng Edge duy nhất.

## Quy ước thiết kế cho D1 (SQLite)
- **Khóa chính:** Dùng `TEXT` (UUIDv4 hoặc ULID) cho các bảng giao dịch/nội dung và `INTEGER` cho khóa phụ tuần tự hoặc bảng nối.
- **Thời gian:** Lưu dạng chuẩn ISO-8601 UTC (`TEXT`, mặc định `strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`) hoặc Unix epoch (`INTEGER`) để dễ truy vấn hết hạn khóa học.
- **Tiền tệ (VNĐ):** Lưu `INTEGER` (đơn vị đồng, không dùng số thực) để đảm bảo chính xác khi đối soát Webhook VietQR.
- **Chống xử lý trùng (Idempotency):** Bảng `payment_webhooks` ràng buộc `UNIQUE(provider, bank_txn_id)` để đảm bảo webhook ngân hàng bắn lại nhiều lần không kích hoạt trùng đơn.

---

```sql
PRAGMA foreign_keys = ON;

-- ============================================================================
-- 1. NGƯỜI DÙNG & HỒ SƠ TÁC GIẢ (AUTH & E-E-A-T)
-- ============================================================================

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  full_name TEXT NOT NULL,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'instructor', 'student')),
  company_name TEXT,
  store_count_range TEXT CHECK (store_count_range IN ('1-2', '3-5', '6-19', '20+')),
  avatar_r2_key TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE authors (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,           -- vd: 'nguyen-duy-linh' (thay cho 'sale-duyha')
  display_name TEXT NOT NULL,
  headline TEXT NOT NULL,              -- vd: 'Chuyên gia bán lẻ - 21 năm điều hành chuỗi'
  bio TEXT NOT NULL,
  credentials_json TEXT,               -- JSON danh sách chuỗi từng điều hành cho Schema Person
  avatar_r2_key TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ============================================================================
-- 2. BLOG, CASE STUDY & ĐIỀU HƯỚNG SEO (THAY THẾ WORDPRESS + YOAST)
-- ============================================================================

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,           -- 'case-study', 'tin-tuc', 'doanh-nghiep'
  name TEXT NOT NULL,
  description TEXT
);

CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content_html TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  author_id TEXT NOT NULL REFERENCES authors(id),
  cover_r2_key TEXT,
  cover_alt TEXT,                      -- Bắt buộc alt chuẩn SEO
  seo_title TEXT,
  seo_description TEXT,
  canonical_url TEXT,
  is_noindex INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX idx_posts_status_pub ON posts(status, published_at DESC);
CREATE INDEX idx_posts_category ON posts(category_id, status);

CREATE TABLE redirects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_path TEXT NOT NULL UNIQUE,    -- Gom URL cũ từ go.nangtambanle.com & vanhanhchuoi.com
  target_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ============================================================================
-- 3. KHÓA HỌC, MODULE, BÀI GIẢNG & QUÀ TẶNG (THAY THẾ GOHIGHLEVEL + LMS)
-- ============================================================================

CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  tier TEXT NOT NULL CHECK (tier IN ('basic', 'advanced', 'combo_vip', 'bootcamp', 'coaching')),
  target_store_range TEXT,             -- vd: '1-2 cửa hàng', '3-19+ cửa hàng'
  price_vnd INTEGER NOT NULL DEFAULT 0,
  original_price_vnd INTEGER,
  access_duration_days INTEGER NOT NULL DEFAULT 365, -- 365 hoặc 730 ngày (như khóa Mặt bằng)
  total_lessons INTEGER NOT NULL DEFAULT 0,
  total_minutes INTEGER NOT NULL DEFAULT 0,
  thumbnail_r2_key TEXT,
  zalo_group_url TEXT,                 -- Link nhóm Zalo cấp sau khi thanh toán
  is_featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE course_modules (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT
);

CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  video_url_or_stream_id TEXT,         -- Cloudflare Stream UID hoặc R2 HLS key
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  resource_r2_key TEXT,                -- Form mẫu, Checklist, Template PDF/XLSX trên R2
  is_free_preview INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE lead_magnets (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  file_r2_key TEXT NOT NULL,
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ============================================================================
-- 4. ĐƠN HÀNG VIETQR, WEBHOOK NGÂN HÀNG & KÍCH HOẠT HỌC VIÊN
-- ============================================================================

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,     -- Mã đối soát ngắn trong nội dung CK, vd: 'NTBL26120901'
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  course_id TEXT NOT NULL REFERENCES courses(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount_vnd INTEGER NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'vietqr' CHECK (payment_method IN ('vietqr', 'bank_transfer', 'manual')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'expired', 'refunded')),
  qr_url TEXT,
  paid_at TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX idx_orders_code ON orders(order_code);
CREATE INDEX idx_orders_email_status ON orders(customer_email, payment_status);

CREATE TABLE payment_webhooks (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,              -- 'sepay', 'casso'
  bank_txn_id TEXT NOT NULL,
  amount_vnd INTEGER NOT NULL,
  transfer_content TEXT,
  raw_payload TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE(provider, bank_txn_id)
);

CREATE TABLE enrollments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  activated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  expires_at TEXT NOT NULL,
  UNIQUE(user_id, course_id)
);

CREATE INDEX idx_enrollments_user ON enrollments(user_id, status);

CREATE TABLE lesson_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed INTEGER NOT NULL DEFAULT 0,
  last_position_sec INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (user_id, lesson_id)
);

-- ============================================================================
-- 5. CỘNG ĐỒNG KÍN & TƯ VẤN COACHING (THAY THẾ FLUENT-COMMUNITY)
-- ============================================================================

CREATE TABLE community_threads (
  id TEXT PRIMARY KEY,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL, -- NULL = thảo luận chung toàn học viện
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  attachment_r2_key TEXT,              -- Bài tập thực hành, file bảng tính, ảnh cửa hàng
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX idx_threads_course ON community_threads(course_id, is_pinned DESC, created_at DESC);

CREATE TABLE community_comments (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES community_threads(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_instructor_reply INTEGER NOT NULL DEFAULT 0, -- Đánh dấu góp ý trực tiếp từ Nguyễn Duy Linh
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE coaching_leads (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  brand_name TEXT,
  store_count INTEGER,
  pain_point TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'scheduled', 'closed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
```
