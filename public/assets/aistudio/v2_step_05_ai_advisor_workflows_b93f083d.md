# Bước 5 (v2.0): Module `ai-advisor` (Cloudflare Vectorize RAG + AI Content Pipeline)

Dán nguyên văn đoạn prompt dưới đây vào **Google AI Studio**:

```markdown
Dựa trên các bước trước, hãy thực hiện **Bước 5 (v2.0): Xây dựng Module `ai-advisor`** tích hợp trí tuệ nhân tạo trực tiếp vào nền tảng Nâng Tầm Bán Lẻ trên Cloudflare.

### Yêu cầu triển khai chi tiết dưới `src/server/modules/ai-advisor/`:

1. **`domain/advisor.entity.ts`**
   - Định nghĩa `KnowledgeChunk`, `AdvisorQuery`, `AdvisorRecommendation` (chứa câu trả lời, danh sách bài Case Study trích dẫn và `recommendedCourseSlug` phù hợp nhất với quy mô chuỗi của người hỏi).
   - Pure helper `chunkMarkdownText(text, maxTokens = 500, overlap = 50)` để cắt nhỏ nội dung sách, Case Study và transcript YouTube `@NangTamBanLe`.

2. **`application/ports.ts` & `application/use-cases.ts`**
   - `VectorIndexPort`: `upsertVectors(vectors)`, `querySimilar(embedding, topK = 5)`.
   - `LlmProviderPort`: `embedText(text)` và `generateStructuredReply({ question, contexts, courses })`.
   - Use Cases:
     - `IndexKnowledgeDocumentUseCase`: Nhận nội dung text/markdown (từ sách, bài viết D1 hoặc transcript video YouTube) -> cắt chunk -> tạo embedding -> lưu vào `RETAIL_KNOWLEDGE_INDEX` (Vectorize) + ghi log vào bảng `ai_knowledge_docs`.
     - `AskRetailAdvisorUseCase`: Nhận câu hỏi từ khách hàng -> kiểm tra Turnstile/RateLimit -> truy vấn Vectorize lấy top 5 đoạn tri thức thực chiến của Nguyễn Duy Linh -> gọi Gemini API (`GEMINI_API_KEY`) hoặc Workers AI trả lời súc tích bằng tiếng Việt, kèm link bài viết liên quan và gợi ý khóa học phù hợp (ví dụ: *Tất tần tật về Mặt Bằng*, *Vận Hành Nội Bộ*, hoặc *Combo VIP 10 tuần*).
     - `DraftSeoPostFromTranscriptUseCase`: Nhận tiêu đề + transcript video YouTube -> tạo bài viết Case Study chuẩn SEO (gồm `title`, `excerpt`, `contentHtml`, `seoTitle`, `seoDescription`) -> trả về cho Admin lưu nháp vào module `cms`.

3. **`infrastructure/` & `presentation/ai-advisor.routes.ts`**
   - `vectorize-index.adapter.ts` (kết nối `env.RETAIL_KNOWLEDGE_INDEX`).
   - `gemini-llm.adapter.ts` (gọi Gemini API qua `fetch` với `GEMINI_API_KEY`, hỗ trợ fallback hoặc streaming SSE).
   - Routes:
     - Public: `POST /api/ai/ask` (ghi nhận `ai_ask` vào `FUNNEL_METRICS`).
     - Admin (`requireAuth` + `requireRole('admin', 'instructor')`): `POST /api/admin/ai/index-doc`, `POST /api/admin/ai/draft-from-transcript`, `GET /api/admin/ai/docs`.
   - Mount `/api/ai` và `/api/admin/ai` vào `src/server/index.ts`.

### Ràng buộc:
- Xuất đầy đủ code từng tệp, strict TypeScript, không dùng `any`, toàn bộ prompt hệ thống của AI cố vấn phải bám sát tri thức bán lẻ thực chiến và không bịa đặt giá/thông tin ngoài dữ liệu cung cấp.
```
