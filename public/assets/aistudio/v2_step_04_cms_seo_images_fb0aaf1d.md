# Bước 4 (v2.0): Module `cms`, E-E-A-T Nguyễn Duy Linh, Sitemap Động & Cloudflare Images

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Dựa trên các bước trước, hãy thực hiện **Bước 4 (v2.0): Xây dựng Module `cms` (Blog, Case Study, E-E-A-T Nguyễn Duy Linh, Sitemap động, Media R2 + Cloudflare Images và Redirect 301)** theo chuẩn Clean Architecture 4 lớp.

### Yêu cầu triển khai chi tiết dưới `src/server/modules/cms/`:

1. **`domain/post.entity.ts`**
   - Pure function `buildArticleJsonLd(post, author, appUrl)`: Sinh JSON-LD `@type: 'Article'` gắn tác giả `@type: 'Person'` (**Nguyễn Duy Linh** — chuyên gia hơn 21 năm điều hành chuỗi bán lẻ).
   - Pure function `buildCourseJsonLd(course, appUrl)`: Sinh JSON-LD `@type: 'Course'` kèm `offers` (giá VNĐ) cho trang chi tiết khóa học.
   - Pure function `generateSeoSlug(title)` chuyển tiếng Việt có dấu thành slug chuẩn.

2. **`application/ports.ts` & `application/use-cases.ts`**
   - `CmsRepository`, `CmsCache` (`CACHE_KV`), `MediaStorage` (`STORAGE` R2).
   - `GetPublicPostUseCase`, `GenerateSitemapXmlUseCase` (gộp trang tĩnh, khóa học `published` và bài viết `isNoindex = 0`), `AdminUpsertPostUseCase` (tự động xóa cache `CACHE_KV`), `ResolveRedirectUseCase`, `ClaimLeadMagnetUseCase` (trang `/qua-tang`).

3. **`infrastructure/` & `presentation/cms.routes.ts`**
   - Public API (`/api/cms`): `GET /posts`, `GET /posts/:slug`, `GET /authors/:slug`, `POST /lead-magnets/:slug/claim`.
   - Admin API (`/api/admin/cms`, bảo vệ bởi `requireAuth` + `requireRole('admin', 'instructor')`): CRUD `posts`, `redirects`, và `POST /media` (upload ảnh <= 5MB lên R2 với tên file chuẩn SEO, trả về URL tối ưu qua Cloudflare Images `/cdn-cgi/image/format=auto,quality=85/media/<key>`).

4. **Tích hợp vào `src/server/index.ts`**
   - `GET /sitemap.xml`, `GET /robots.txt` (chặn `/admin`, `/api/`, `/cam-on-dang-ky`, `/community/`), `GET /media/*` (cache R2 `immutable` 1 năm), và kích hoạt Edge SSR Meta Injector cho `/`, `/khoa-hoc/*`, `/kien-thuc/*`, `/sach`.

### Ràng buộc:
- Xuất đầy đủ code từng tệp, strict TypeScript, không dùng `any`.
```
