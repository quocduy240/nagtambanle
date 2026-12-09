export function CourseComparisonMatrix() {
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-slate-700">
            <th className="px-4 py-3.5">Tiêu chí so sánh</th>
            <th className="px-4 py-3.5">Nâng Tầm Bán Lẻ – Cơ bản</th>
            <th className="px-4 py-3.5">Chuyên đề Nâng cao</th>
            <th className="bg-amber-50/70 px-4 py-3.5 text-amber-900">
              Combo VIP 10 tuần · Khuyên dùng
            </th>
            <th className="px-4 py-3.5">Coaching 1-1 / 1-4</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 text-slate-700">
          <tr>
            <td className="px-4 py-3 font-medium text-slate-900">Quy mô phù hợp</td>
            <td className="px-4 py-3">1–2 cửa hàng, mới khởi tạo</td>
            <td className="px-4 py-3">2–5 cửa hàng, vướng 1 mảng cụ thể</td>
            <td className="bg-amber-50/35 px-4 py-3 font-medium text-slate-900">
              3–19+ cửa hàng, chuẩn hóa toàn diện
            </td>
            <td className="px-4 py-3">Chuỗi mở rộng nhanh, cần giải pháp riêng</td>
          </tr>
          <tr>
            <td className="px-4 py-3 font-medium text-slate-900">Bài toán giải quyết</td>
            <td className="px-4 py-3">Tư duy nền tảng &amp; mô hình kinh doanh</td>
            <td className="px-4 py-3">Gỡ nút thắt CX, SOP, tồn kho hoặc mặt bằng</td>
            <td className="bg-amber-50/35 px-4 py-3">
              Đồng bộ cả 3 trụ cột: 11 bước CX, Hàng hóa, Công ca &amp; Lương
            </td>
            <td className="px-4 py-3">Tháo gỡ trực tiếp tổ chức, tài chính &amp; nhân chuỗi</td>
          </tr>
          <tr>
            <td className="px-4 py-3 font-medium text-slate-900">Hình thức &amp; Thời hạn</td>
            <td className="px-4 py-3">Video quay sẵn · 1 năm</td>
            <td className="px-4 py-3">Video quay sẵn · 1–2 năm</td>
            <td className="bg-amber-50/35 px-4 py-3">Video (1 năm) + lộ trình 10 tuần</td>
            <td className="px-4 py-3">Kèm cặp trực tiếp 1-1 hoặc nhóm nhỏ 1-4</td>
          </tr>
          <tr>
            <td className="px-4 py-3 font-medium text-slate-900">Tài nguyên &amp; Đồng hành</td>
            <td className="px-4 py-3">Tài liệu cơ bản + Cộng đồng kín</td>
            <td className="px-4 py-3">Form, checklist, case study + Zalo</td>
            <td className="bg-amber-50/35 px-4 py-3">Full Template + 12 buổi Zoom Q&amp;A</td>
            <td className="px-4 py-3">Audit vận hành trực tiếp cùng Nguyễn Duy Linh</td>
          </tr>
          <tr>
            <td className="px-4 py-3 font-medium text-slate-900">Học phí công khai</td>
            <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums">
              2.900.000đ
            </td>
            <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums">
              3.900.000đ – 4.900.000đ
            </td>
            <td className="bg-amber-50/35 px-4 py-3 font-mono font-bold text-amber-900 tabular-nums">
              12.900.000đ (Tiết kiệm 31%)
            </td>
            <td className="px-4 py-3 font-medium text-slate-900">Liên hệ đánh giá hồ sơ</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
