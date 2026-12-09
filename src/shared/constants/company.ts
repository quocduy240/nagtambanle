export const COMPANY_INFO = {
  legalName: 'Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ',
  brandName: 'Nâng Tầm Bán Lẻ',
  taxId: '0318567520',
  legalRepresentative: 'Tô Thị Thu Hường',
  address: 'Tầng 1 (trệt), Tòa nhà International Plaza, Số 343 Phạm Ngũ Lão, Phường Bến Thành, TP. Hồ Chí Minh',
  hotline: '0909982345',
  email: 'donghanh@nangtambanle.com',
  domain: 'https://nangtambanle.com',
  youtubeUrl: 'https://www.youtube.com/@NangTamBanLe',
} as const;

export const FOUNDER_PROFILE = {
  slug: 'nguyen-duy-linh',
  name: 'Nguyễn Duy Linh',
  title: 'Chuyên gia sáng lập & Giảng viên chính',
  experienceYears: 21,
  headline: 'Hơn 21 năm trực tiếp điều hành tại các chuỗi bán lẻ và dịch vụ hàng đầu Việt Nam',
  credentials: [
    'Thế Giới Di Động — Phó Giám đốc Bán hàng Toàn quốc, Thành viên BOD',
    'Điện Máy Xanh — Phó Tổng Giám đốc',
    'The Coffee House — Nguyên Chủ tịch HĐQT',
    "Pizza 4P's — Thành viên BOD",
    'Tiki.vn — Thành viên BOD',
    'Seedcom — Đồng sáng lập (Co-founder)',
    'Juno / Hnoss / Eva De Eva — Nguyên Tổng Giám đốc (CEO)',
    'Nha Khoa Kim — Nguyên Phó Tổng Giám đốc Phát triển',
    'BigC — Giám đốc Hardlines Toàn quốc',
    'Best Carings — Giám đốc Thu mua Toàn quốc',
  ],
  book: {
    title: 'Lựa Chọn, Thiết Kế Và Nuôi Sống Trải Nghiệm Khách Hàng',
    publisher: 'NXB Thế Giới',
    pages: 258,
    coverPriceVnd: 169000,
  },
} as const;

export const COURSE_TIERS = ['basic', 'advanced', 'combo_vip', 'bootcamp', 'coaching'] as const;
export type CourseTier = (typeof COURSE_TIERS)[number];

export const ORDER_STATUSES = ['pending', 'paid', 'expired', 'refunded'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const USER_ROLES = ['admin', 'instructor', 'student'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const STORE_COUNT_RANGES = ['1-2', '3-5', '6-19', '20+'] as const;
export type StoreCountRange = (typeof STORE_COUNT_RANGES)[number];

export const COACHING_LEAD_STATUSES = ['new', 'contacted', 'scheduled', 'closed'] as const;
export type CoachingLeadStatus = (typeof COACHING_LEAD_STATUSES)[number];

export const NOINDEX_ROUTE_PREFIXES = [
  '/cam-on-dang-ky',
  '/checkout',
  '/admin',
  '/community',
] as const;

export interface PillarItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  bullets: string[];
}

export const THREE_PILLARS: PillarItem[] = [
  {
    id: 'cx',
    index: '01',
    title: 'Trải nghiệm Khách hàng (CX)',
    summary: 'Thiết kế hành trình khách hàng đồng nhất để tăng tỷ lệ quay lại và giá trị vòng đời (CLV).',
    bullets: [
      'Phân tích chân dung khách hàng & ứng dụng mô hình Canvas nhu cầu khách hàng.',
      '11 bước xây dựng hành trình trải nghiệm khách hàng toàn diện tại điểm bán.',
      'Chuẩn hóa bộ tiêu chuẩn cứng & tiêu chuẩn mềm, cá nhân hóa trải nghiệm.',
    ],
  },
  {
    id: 'merchandising',
    index: '02',
    title: 'Quản trị Hàng hóa & Thương mại',
    summary: 'Tối ưu dòng tiền tồn kho, biên lợi nhuận và tốc độ quay vòng hàng hóa trên toàn chuỗi.',
    bullets: [
      'Dự báo nhu cầu dựa trên dữ liệu bán hàng và xu hướng mùa vụ.',
      'Kỹ năng thu mua, định giá bán và xây dựng kế hoạch khuyến mãi cả năm.',
      'Quy hoạch, phân bổ & trưng bày hàng hóa (Merchandising) và kiểm soát thất thoát.',
    ],
  },
  {
    id: 'operations',
    index: '03',
    title: 'Vận hành Nội bộ, Nhân sự & Mặt bằng',
    summary: 'Chuẩn hóa SOP để chuỗi tự vận hành mượt mà khi mở rộng từ 2 lên 5–19+ cửa hàng.',
    bullets: [
      'Định biên nhân sự, định biên giờ công, xếp công ca khoa học và lương thưởng 3P.',
      'Thiết kế sơ đồ tổ chức và hành trình nhân viên gắn kết mục tiêu doanh thu.',
      'Tiêu chí lựa chọn, thẩm định tài chính và đàm phán mặt bằng với chủ bất động sản.',
    ],
  },
];

export interface CourseSeedItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  tier: CourseTier;
  targetStoreRange: string;
  priceVnd: number;
  originalPriceVnd: number | null;
  accessDurationDays: number;
  totalLessons: number;
  totalMinutes: number;
  isFeatured: boolean;
}

export const INITIAL_COURSES: CourseSeedItem[] = [
  {
    id: 'course-co-ban',
    slug: 'co-ban',
    title: 'Nâng Tầm Bán Lẻ – Cơ bản',
    subtitle: 'Tư duy nền tảng và mô hình kinh doanh cho chủ chuỗi 1–2 cửa hàng mới khởi tạo.',
    tier: 'basic',
    targetStoreRange: '1–2 cửa hàng',
    priceVnd: 2900000,
    originalPriceVnd: 3900000,
    accessDurationDays: 365,
    totalLessons: 18,
    totalMinutes: 420,
    isFeatured: false,
  },
  {
    id: 'course-cx',
    slug: 'trai-nghiem-khach-hang',
    title: 'Trải Nghiệm Khách Hàng – Nâng cao',
    subtitle: '11 bước thiết kế trải nghiệm khách hàng toàn diện giúp tăng CLV và giữ chân khách hàng.',
    tier: 'advanced',
    targetStoreRange: '2–5 cửa hàng',
    priceVnd: 4900000,
    originalPriceVnd: 6500000,
    accessDurationDays: 365,
    totalLessons: 24,
    totalMinutes: 610,
    isFeatured: false,
  },
  {
    id: 'course-hang-hoa',
    slug: 'quan-tri-hang-hoa',
    title: 'Quản Trị Hàng Hoá – Nâng cao',
    subtitle: 'Dự báo nhu cầu, định giá, trưng bày Merchandising và quản trị tồn kho chuẩn chuỗi.',
    tier: 'advanced',
    targetStoreRange: '2–5 cửa hàng',
    priceVnd: 4900000,
    originalPriceVnd: 6500000,
    accessDurationDays: 365,
    totalLessons: 22,
    totalMinutes: 580,
    isFeatured: false,
  },
  {
    id: 'course-van-hanh',
    slug: 'van-hanh-noi-bo',
    title: 'Vận Hành Nội Bộ – Hành Trình Nhân Viên',
    subtitle: 'Chuẩn hóa SOP, định biên nhân sự, quản lý công ca và cơ chế lương thưởng 3P.',
    tier: 'advanced',
    targetStoreRange: '2–5 cửa hàng',
    priceVnd: 4900000,
    originalPriceVnd: 6500000,
    accessDurationDays: 365,
    totalLessons: 26,
    totalMinutes: 640,
    isFeatured: false,
  },
  {
    id: 'course-mat-bang',
    slug: 'mat-bang',
    title: 'Tất Tần Tật Về Mặt Bằng',
    subtitle: 'Tiêu chí khảo sát, thẩm định điểm hòa vốn và kỹ năng đàm phán hợp đồng thuê dài hạn.',
    tier: 'advanced',
    targetStoreRange: '2–10+ cửa hàng',
    priceVnd: 3900000,
    originalPriceVnd: 5200000,
    accessDurationDays: 730,
    totalLessons: 16,
    totalMinutes: 390,
    isFeatured: false,
  },
  {
    id: 'course-combo-vip',
    slug: 'combo-vip-10-tuan',
    title: 'Combo VIP Online — 10 Tuần Nâng Cấp Chuỗi',
    subtitle: 'Đồng bộ trọn bộ 3 trụ cột CX, Hàng hóa, Công ca & Lương kèm 12 buổi Zoom Q&A trực tiếp.',
    tier: 'combo_vip',
    targetStoreRange: '3–19+ cửa hàng',
    priceVnd: 12900000,
    originalPriceVnd: 18600000,
    accessDurationDays: 365,
    totalLessons: 90,
    totalMinutes: 2250,
    isFeatured: true,
  },
  {
    id: 'course-10-ngay',
    slug: '10-ngay-thuc-chien',
    title: '10 Ngày Thực Chiến Nâng Tầm Bán Lẻ',
    subtitle: 'Lộ trình bứt phá ngắn hạn tập trung xử lý ngay các điểm nghẽn doanh thu và chi phí.',
    tier: 'bootcamp',
    targetStoreRange: '2–10 cửa hàng',
    priceVnd: 5900000,
    originalPriceVnd: 7900000,
    accessDurationDays: 365,
    totalLessons: 20,
    totalMinutes: 540,
    isFeatured: false,
  },
];

export const CLIENT_BRAND_LOGOS = [
  { name: 'Thế Giới Di Động', alt: 'Logo Thế Giới Di Động — đối tác và kinh nghiệm điều hành' },
  { name: 'Điện Máy Xanh', alt: 'Logo Điện Máy Xanh — chuỗi bán lẻ điện máy' },
  { name: 'The Coffee House', alt: 'Logo The Coffee House — chuỗi F&B' },
  { name: "Pizza 4P's", alt: "Logo Pizza 4P's — hệ thống nhà hàng dịch vụ" },
  { name: 'Tiki.vn', alt: 'Logo Tiki.vn — nền tảng thương mại điện tử' },
  { name: 'Seedcom', alt: 'Logo Seedcom — tập đoàn bán lẻ công nghệ' },
  { name: 'Juno', alt: 'Logo Juno — chuỗi bán lẻ thời trang giày túi' },
  { name: 'Hnoss', alt: 'Logo Hnoss — chuỗi bán lẻ thời trang nữ' },
  { name: 'Eva De Eva', alt: 'Logo Eva De Eva — thương hiệu thời trang' },
  { name: 'Nha Khoa Kim', alt: 'Logo Nha Khoa Kim — hệ thống phòng khám tiêu chuẩn chuỗi' },
  { name: 'BigC', alt: 'Logo BigC — hệ thống đại siêu thị' },
  { name: 'Best Carings', alt: 'Logo Best Carings — hệ thống bán lẻ điện máy' },
  { name: 'M Village', alt: 'Logo M Village — chuỗi lưu trú hiện đại' },
  { name: 'Urban Station', alt: 'Logo Urban Station — chuỗi cà phê tiên phong' },
  { name: 'Kingfoodmart', alt: 'Logo Kingfoodmart — chuỗi siêu thị thực phẩm' },
] as const;

export const TESTIMONIALS = [
  {
    name: 'Masuko Yosuke',
    role: 'Nhà sáng lập',
    organization: "Pizza 4P's",
    quote:
      'Góc nhìn vận hành thực chiến và sự kỷ luật trong trải nghiệm khách hàng của anh Nguyễn Duy Linh đã giúp đội ngũ xây dựng nền tảng quản trị chuỗi bài bản ngay từ giai đoạn tăng trưởng nóng.',
  },
  {
    name: 'Sử Duy Bin',
    role: 'Tổng Giám đốc (CEO)',
    organization: 'Hệ thống Nha Khoa Kim',
    quote:
      'Khi chuẩn hóa lại sơ đồ tổ chức, định biên giờ công và hệ thống KPI vận hành theo 3 trụ cột thực chiến, năng suất phòng khám tăng rõ rệt mà không làm đứt gãy chất lượng phục vụ.',
  },
  {
    name: 'Nguyễn Hải Ninh',
    role: 'Đồng sáng lập',
    organization: 'Urban Station, The Coffee House & M Village',
    quote:
      'Điểm khác biệt lớn nhất tại Nâng Tầm Bán Lẻ là mọi biểu mẫu, SOP và tư duy mặt bằng đều xuất phát từ người đã trực tiếp điều hành hàng trăm điểm bán tại Việt Nam.',
  },
] as const;

export const CONTACT_FAQS = [
  {
    question: 'Khoá học gồm những gì?',
    answer:
      'Khi đăng ký thành công, bạn được cấp tài khoản học tập trực tuyến với hệ thống video bài giảng quay sẵn (thời hạn truy cập 1–2 năm tùy chương trình), đi kèm bộ tài nguyên thực hành gồm form mẫu, checklist, template tiêu chuẩn dịch vụ và case study thực tế. Ngoài ra, học viên còn được tham gia Cộng đồng kín Nâng Tầm Bán Lẻ và nhóm Zalo riêng để hỏi đáp định kỳ qua Zoom cùng chuyên gia Nguyễn Duy Linh.',
  },
  {
    question: 'Tôi chưa kích hoạt được khoá học.',
    answer:
      'Sau khi chuyển khoản, thông tin đăng nhập sẽ được gửi tự động về email bạn đã đăng ký. Nếu sau 15 phút chưa nhận được email, vui lòng kiểm tra mục Thư rác (Spam) hoặc Quảng cáo (Promotions). Trường hợp vẫn chưa tìm thấy, hãy liên hệ Hotline 0909982345 hoặc gửi ảnh xác nhận chuyển khoản về donghanh@nangtambanle.com để được hỗ trợ mở quyền truy cập.',
  },
  {
    question: 'Cách tham dự Group học tập.',
    answer:
      'Đường dẫn tham gia nhóm Zalo học viên và hướng dẫn đăng nhập Cộng đồng kín Nâng Tầm Bán Lẻ được đính kèm ngay trong email kích hoạt khóa học. Tại đây, bạn có thể đăng bài thực hành để anh Nguyễn Duy Linh góp ý trực tiếp và nhận lịch hỏi đáp Zoom định kỳ hàng tháng.',
  },
  {
    question: 'Chính sách hoàn tiền khoá học.',
    answer:
      'Quy định về quyền lợi học viên, điều kiện xử lý yêu cầu hỗ trợ hoặc hoàn hủy được áp dụng theo Chính sách dịch vụ của Công ty TNHH Tư Vấn Nâng Tầm Bán Lẻ. Vui lòng liên hệ donghanh@nangtambanle.com hoặc Hotline 0909982345 để được kiểm tra và giải đáp cụ thể.',
  },
] as const;
