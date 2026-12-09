# Bộ Dữ Liệu Tổng Hợp Thiết Kế Website Nâng Tầm Bán Lẻ (Bản Nâng Cấp)

Tài liệu này đóng gói toàn bộ phân tích chuyên môn, kiến trúc UX/UI, phễu chuyển đổi, nội dung hoàn thiện và tiêu chuẩn Technical SEO được đúc kết từ hệ thống [Nâng Tầm Bán Lẻ](https://nangtambanle.com/) và `go.nangtambanle.com`, làm đầu vào trực tiếp cho việc thiết kế và lập trình phiên bản web mới tối ưu hơn.

---

## 1. Thông Tin Định Danh, Pháp Lý & Chuyên Gia (Đã Chuẩn Hóa)

- **Đơn vị chủ quản:** Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ ([Trang chủ Nâng Tầm Bán Lẻ](https://nangtambanle.com/))
- **Mã số thuế:** `0318567520` *(Khắc phục lỗi ghi sai `3018567520` trên trang cảm ơn cũ)* ([Dữ liệu Pháp luật](https://dulieuphapluat.vn/cong-cu/ma-so-thue/0318567520-cong-ty-tnhh-tu-van-nang-tam-ban-le.html))
- **Đại diện theo pháp luật:** Tô Thị Thu Hường
- **Địa chỉ chuẩn:** Tầng 1 (trệt), Tòa nhà International Plaza, Số 343 Phạm Ngũ Lão, Phường Bến Thành, TP. Hồ Chí Minh, Việt Nam *(Thống nhất thay cho địa chỉ cũ 141 Nguyễn Thái Bình)*
- **Hotline / Email hỗ trợ:** `0909982345` | `donghanh@nangtambanle.com`
- **Chuyên gia sáng lập & Giảng viên chính:** **Nguyễn Duy Linh**
  - **Thâm niên:** Hơn 21 năm trực tiếp điều hành tại các chuỗi bán lẻ và dịch vụ hàng đầu Việt Nam ([khóa Vận hành nội bộ](https://go.nangtambanle.com/khoa-hoc-van-hanh-noi-bo-hanh-trinh-nhan-vien)).
  - **Hồ sơ năng lực (C-level / Điều hành):** Thế Giới Di Động (Phó GĐ Bán hàng Toàn quốc, BOD), Điện Máy Xanh (Phó TGĐ), The Coffee House (Nguyên Chủ tịch HĐQT), Pizza 4P's (BOD), Tiki.vn (BOD), Seedcom (Co-founder), Juno / Hnoss / Eva De Eva (Nguyên CEO), Nha Khoa Kim (Nguyên Phó TGĐ Phát triển), BigC (GĐ Hardlines Toàn quốc), Best Carings (GĐ Thu mua Toàn quốc).
  - **Tác giả sách:** [*Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng*](https://go.nangtambanle.com/lua-chon-thiet-ke-va-nuoi-song-trai-nghiem-khach-hang) (NXB Thế Giới, 258 trang, giá bìa 169.000đ).

---

## 2. Hệ Quy Chiếu Chuyên Môn (3 Trụ Cột Cốt Lõi)

Trang web mới cần thể hiện rõ triết lý **vận hành chuỗi thực chiến (Operational Retail)**, giải quyết 5 nỗi đau của chủ chuỗi SME Việt Nam (thiếu chân dung khách hàng, sai sơ đồ tổ chức, lương thưởng mất cân bằng, công ca thiếu khoa học, yếu quản trị hàng hóa/tồn kho) thông qua 3 trụ cột ([chương trình đào tạo](https://go.nangtambanle.com/khoa-hoc-xay-dung-chuoi-ban-le-van-hanh-tron-tru-hieu-suat-cao)):

1. **Trụ cột 1 – Trải nghiệm Khách hàng (CX):**
   - Phân tích chân dung khách hàng & ứng dụng mô hình Canvas nhu cầu khách hàng.
   - 11 bước xây dựng hành trình trải nghiệm khách hàng toàn diện.
   - Bộ tiêu chuẩn cứng & tiêu chuẩn mềm; cá nhân hóa trải nghiệm để tăng giá trị vòng đời (CLV).
2. **Trụ cột 2 – Quản trị Hàng hóa & Thương mại:**
   - Dự báo nhu cầu dựa trên dữ liệu và xu hướng.
   - Kỹ năng thu mua & định giá; xây dựng kế hoạch khuyến mãi năm.
   - Quy hoạch, phân bổ & trưng bày hàng hóa (Merchandising) và quản trị tồn kho/kiểm kê.
3. **Trụ cột 3 – Vận hành Nội bộ, Nhân sự & Mặt bằng:**
   - Chuẩn hóa SOP để chuỗi tự vận hành khi mở rộng từ 2 lên 5–19+ cửa hàng.
   - Định biên nhân sự, định biên giờ công, quản lý công ca và thiết kế lương thưởng (3P).
   - Tiêu chí lựa chọn, thẩm định và đàm phán mặt bằng với chủ bất động sản ([Tất tần tật về Mặt Bằng](https://go.nangtambanle.com/tat-tan-tat-ve-mat-bang)).

---

## 3. Kiến Trúc Thông Tin & Sitemap Đề Xuất (Hợp Nhất Một Tên Miền)

Thay vì tách đôi WordPress (`nangtambanle.com`) và GoHighLevel (`go.nangtambanle.com`) gây đứt gãy điều hướng, bản web mới nên hợp nhất toàn bộ trên **một tên miền duy nhất**:

- `/` — **Trang chủ:** Hero 1 phiên bản thống nhất ("hơn 21 năm"), 3 trụ cột giá trị, dải 15 logo thương hiệu (tối ưu `alt`), Sách chuyên khảo, Bảng so sánh lộ trình khóa học, Testimonial lãnh đạo chuỗi, Tin tức/Case Study nổi bật.
- `/khoa-hoc/` — **Trung tâm Khóa học & Lộ trình:**
  - `/khoa-hoc/co-ban/` — Nâng Tầm Bán Lẻ – Cơ bản
  - `/khoa-hoc/trai-nghiem-khach-hang/` — Trải Nghiệm KH – Nâng cao
  - `/khoa-hoc/quan-tri-hang-hoa/` — Quản Trị Hàng Hoá – Nâng cao
  - `/khoa-hoc/van-hanh-noi-bo/` — Vận Hành Nội Bộ – Hành Trình Nhân Viên
  - `/khoa-hoc/mat-bang/` — Tất tần tật về Mặt Bằng
  - `/khoa-hoc/combo-vip-10-tuan/` — Combo VIP Online (10 tuần nâng cấp mô hình chuỗi)
  - `/khoa-hoc/10-ngay-thuc-chien/` — 10 Ngày Thực Chiến
- `/coaching/` — Chương trình Coaching 1-1, 1-4 (Luồng đặt lịch tư vấn riêng).
- `/sach/` — Landing page sách *Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng* + link mua Tiki/Shopee.
- `/kien-thuc/` — Blog chuyên môn: Case Study thực chiến (như [Cách mạng năng suất tại Nha Khoa Kim](https://nangtambanle.com/cach-mang-nang-suat-o-nha-khoa-kim/)), Góc nhìn SME, Tin tức thị trường.
- `/qua-tang/` — Kho tài nguyên miễn phí (Lead Magnet: Template, Checklist).
- `/community/` — Cổng đăng nhập học viện E-learning & Cộng đồng kín.
- `/lien-he/` — Thông tin liên hệ, bản đồ & bộ 4 câu hỏi FAQ hoàn chỉnh.
- `/cam-on-dang-ky/` *(Gắn `noindex, nofollow`)* — Trang xác nhận sau đăng ký/thanh toán QR.

---

## 4. Phễu Chuyển Đổi & Bảng So Sánh Khóa Học (Giảm Ma Sát CRO)

### 4.1. Luồng phễu 4 bước
1. **Thu hút (TOFU):** Bài viết Case Study gốc trên `/kien-thuc/`, kênh [YouTube @NangTamBanLe](https://www.youtube.com/@NangTamBanLe), trang `/qua-tang/`.
2. **Thuyết phục (MOFU):** Bảng so sánh lộ trình theo quy mô chuỗi + Chứng thực từ lãnh đạo (Masuko Yosuke, Đinh Anh Huân, Nguyễn Hải Ninh, Sử Duy Bin, Dung Cao, Mai Hoàng Phương).
3. **Chuyển đổi (BOFU):**
   - *E-learning (Self-serve):* Form đăng ký thuần Việt (**Họ tên, Email, Số điện thoại** — bỏ *Edit Shipping Details*) -> Quét mã QR kích hoạt tự động.
   - *Coaching 1-1 / 1-4 (High-ticket):* Form đăng ký tư vấn kèm trường *Quy mô số cửa hàng* -> Đội ngũ liên hệ trực tiếp.
4. **Kích hoạt & Giữ chân:** Email tự động cấp tài khoản E-learning + Link Cộng đồng kín + Nhóm Zalo + Lịch Zoom Q&A định kỳ.

### 4.2. Bảng so sánh lộ trình khóa học (Đặt ngay trên Form đăng ký)

| Tiêu chí so sánh | Nâng Tầm Bán Lẻ – Cơ bản | Chuyên đề Nâng cao (CX / Hàng hóa / Vận hành / Mặt bằng) | Combo VIP 10 tuần *(Khuyên dùng)* | Coaching 1-1 / 1-4 |
| :--- | :--- | :--- | :--- | :--- |
| **Quy mô phù hợp** | 1–2 cửa hàng, mới khởi tạo | 2–5 cửa hàng, vướng 1 mảng cụ thể | 3–19+ cửa hàng, chuẩn hóa toàn diện | Chuỗi mở rộng nhanh, cần giải pháp riêng |
| **Bài toán giải quyết** | Tư duy nền tảng & mô hình kinh doanh | Gỡ nút thắt CX, SOP nhân sự, tồn kho hoặc đàm phán mặt bằng | Đồng bộ cả 3 trụ cột: 11 bước CX, Hàng hóa, Công ca & Lương | Tháo gỡ trực tiếp tổ chức, tài chính & nhân chuỗi |
| **Hình thức & Thời hạn** | Video quay sẵn *(bổ sung thời lượng)* | Video quay sẵn (1–2 năm tùy khóa) | Video quay sẵn (1 năm) + lộ trình 10 tuần | Kèm cặp trực tiếp 1-1 hoặc nhóm nhỏ 1-4 |
| **Tài nguyên & Đồng hành** | Tài liệu cơ bản + Cộng đồng kín | Form, checklist, case study + Zalo | Full Template + 12 buổi Zoom Q&A | Audit vận hành trực tiếp cùng Nguyễn Duy Linh |
| **Học phí** | *(Công khai mức giá)* | *(Công khai giá lẻ từng khóa)* | *(Công khai giá gói & % tiết kiệm)* | Liên hệ tư vấn & đánh giá hồ sơ |
| **CTA** | Đăng ký học ngay | Chọn chuyên đề | Đăng ký Combo VIP | Đặt lịch trao đổi 1-1 |

---

## 5. Nội Dung Chuẩn Hóa Thay Thế Các Điểm Lỗi Hiện Tại

### 5.1. Bộ 4 FAQ hoàn chỉnh cho trang Liên hệ (`/lien-he/`)
- **Khoá học gồm những gì?**
  > Khi đăng ký thành công, bạn được cấp tài khoản học tập trực tuyến với hệ thống video bài giảng quay sẵn (thời hạn truy cập 1–2 năm tùy chương trình), đi kèm bộ tài nguyên thực hành gồm form mẫu, checklist, template tiêu chuẩn dịch vụ và case study thực tế. Ngoài ra, học viên còn được tham gia Cộng đồng kín Nâng Tầm Bán Lẻ và nhóm Zalo riêng để hỏi đáp định kỳ qua Zoom cùng chuyên gia Nguyễn Duy Linh.
- **Tôi chưa kích hoạt được khoá học.**
  > Sau khi chuyển khoản, thông tin đăng nhập sẽ được gửi tự động về email bạn đã đăng ký. Nếu sau 15 phút chưa nhận được email, vui lòng kiểm tra mục Thư rác (Spam) hoặc Quảng cáo (Promotions). Trường hợp vẫn chưa tìm thấy, hãy liên hệ Hotline `0909982345` hoặc gửi ảnh xác nhận chuyển khoản về `donghanh@nangtambanle.com` để được hỗ trợ mở quyền truy cập.
- **Cách tham dự Group học tập.**
  > Đường dẫn tham gia nhóm Zalo học viên và hướng dẫn đăng nhập Cộng đồng kín Nâng Tầm Bán Lẻ được đính kèm ngay trong email kích hoạt khóa học. Tại đây, bạn có thể đăng bài thực hành để anh Nguyễn Duy Linh góp ý trực tiếp và nhận lịch hỏi đáp Zoom định kỳ hàng tháng.
- **Chính sách hoàn tiền khoá học.**
  > Quy định về quyền lợi học viên, điều kiện xử lý yêu cầu hỗ trợ hoặc hoàn hủy được áp dụng theo Chính sách dịch vụ của Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ. Vui lòng liên hệ `donghanh@nangtambanle.com` hoặc Hotline `0909982345` để được kiểm tra và giải đáp cụ thể.

### 5.2. Nội dung trang Cảm ơn (`/cam-on-dang-ky`, thay thế khối Lorem Ipsum)
- **Hướng dẫn 3 bước sau đăng ký:** (1) Kiểm tra email kích hoạt tài khoản -> (2) Tham gia nhóm Zalo học viên -> (3) Liên hệ Hotline `0909982345` nếu cần hỗ trợ gấp.
- **Khối nhận xét thật (thay thế *Lorem Ipsum / Darcel Ballentine / Leatrice Handler*):** Dùng 3 trích dẫn thật của **Masuko Yosuke** (Sáng lập Pizza 4P's), **Sử Duy Bin** (CEO Nha Khoa Kim), và **Nguyễn Hải Ninh** (Đồng sáng lập Urban Station, The Coffee House, M Village) từ [trang chủ](https://nangtambanle.com/) và [trang Mặt Bằng](https://go.nangtambanle.com/tat-tan-tat-ve-mat-bang).
- **Footer:** Hiển thị chuẩn MST `0318567520` và địa chỉ `343 Phạm Ngũ Lão, P. Bến Thành, TP.HCM`.

---

## 6. Checklist Tiêu Chuẩn Technical SEO & E-E-A-T Cho Bản Clone

- [ ] **Hợp nhất tên miền:** Không tách landing page sang subdomain riêng; điều hướng 301 hoặc gom bài gốc từ [vanhanhchuoi.com](https://vanhanhchuoi.com/contact/) về tên miền chính; xử lý dứt điểm trạng thái khóa mật khẩu của [nangtambanle.vn](https://nangtambanle.vn/).
- [ ] **Chuẩn hóa E-E-A-T tác giả:** Thay tài khoản [`sale-duyha`](https://nangtambanle.com/author/sale-duyha/) bằng trang tác giả chính thức của **Nguyễn Duy Linh**, gắn Schema `Person` / `Author` liên kết với tiểu sử điều hành.
- [ ] **Thẻ `noindex` trang nội bộ:** Chặn index toàn bộ trang cảm ơn, trang đăng nhập cộng đồng và trang giỏ hàng/QR.
- [ ] **Tối ưu ảnh & DOM:** Đặt `alt` mô tả tên thương hiệu cho cả 15 logo (thay vì `Logo 1`–`Logo 15`), bỏ lặp phần tử DOM trong carousel.
- [ ] **Chiến lược nội dung gốc:** Giảm bài đăng lại từ báo chí (Cafebiz, Nhịp sống thị trường), tăng cường chuyển hóa các video thực chiến về AI lập ngân sách, quản trị tồn kho, lương 3P trên [YouTube @NangTamBanLe](https://www.youtube.com/@NangTamBanLe) thành bài viết Case Study phân tích số liệu độc quyền.
