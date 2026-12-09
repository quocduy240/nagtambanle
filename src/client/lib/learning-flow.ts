import type { CourseSummaryDto } from '../../shared/contracts/index';
import type { StoreCountRange } from '../../shared/constants/company';

export type BottleneckId = 'cx' | 'org' | 'salary_3p' | 'scheduling' | 'inventory';

export interface RetailBottleneckOption {
  id: BottleneckId;
  code: string;
  label: string;
  impactNote: string;
  pillarIndex: 0 | 1 | 2;
}

export const RETAIL_BOTTLENECKS: RetailBottleneckOption[] = [
  {
    id: 'cx',
    code: '01',
    label: 'Thiếu chân dung khách hàng & điểm chạm CX đồng nhất',
    impactNote: 'Tỷ lệ khách quay lại thấp, phụ thuộc giảm giá để kéo doanh thu.',
    pillarIndex: 0,
  },
  {
    id: 'org',
    code: '02',
    label: 'Sai sơ đồ tổ chức, chủ chuỗi ôm việc vận hành sự vụ',
    impactNote: 'Mở thêm cửa hàng là đứt gãy kiểm soát, cửa hàng trưởng quá tải.',
    pillarIndex: 2,
  },
  {
    id: 'salary_3p',
    code: '03',
    label: 'Lương thưởng mất cân bằng, khó giữ nhân sự tuyến đầu',
    impactNote: 'Quỹ lương tăng nhưng doanh số/nhân viên giảm, nhân sự giỏi nghỉ việc.',
    pillarIndex: 2,
  },
  {
    id: 'scheduling',
    code: '04',
    label: 'Xếp công ca cảm tính, thiếu người giờ cao điểm',
    impactNote: 'Thất thoát đơn hàng giờ vàng và lãng phí giờ công khung giờ vắng.',
    pillarIndex: 2,
  },
  {
    id: 'inventory',
    code: '05',
    label: 'Tồn kho ứ đọng dòng tiền nhưng đứt mã bán chạy',
    impactNote: 'Lợi nhuận nằm hết trong kho, thiếu quy hoạch định mức & khuyến mãi.',
    pillarIndex: 1,
  },
];

export interface DiagnosticRecommendation {
  course: CourseSummaryDto | null;
  matchedPillarIndex: 0 | 1 | 2;
  savingsVnd: number;
  savingsPercent: number;
  headline: string;
  reasoning: string;
  suggestedAiPrompt: string;
}

export function recommendCourseForDiagnostic(input: {
  selectedBottlenecks: BottleneckId[];
  storeScale: StoreCountRange;
  courses: CourseSummaryDto[];
}): DiagnosticRecommendation {
  const { selectedBottlenecks, storeScale, courses } = input;
  const activeSet = new Set(selectedBottlenecks);

  let targetSlug = 'combo-vip-10-tuan';
  let matchedPillarIndex: 0 | 1 | 2 = 2;
  let headline = 'Chuẩn hóa đồng bộ 3 trụ cột để nhân chuỗi bền vững';
  let reasoning =
    'Với nhiều điểm nghẽn đan xen khi mở rộng từ 3 điểm bán trở lên, Combo VIP 10 Tuần giúp đồng bộ cùng lúc CX, Quản trị Hàng hóa, Công ca & Lương 3P kèm 12 buổi Zoom Q&A.';

  if (storeScale === '1-2' && selectedBottlenecks.length <= 1 && !activeSet.has('inventory') && !activeSet.has('cx')) {
    targetSlug = 'co-ban';
    matchedPillarIndex = 2;
    headline = 'Thiết lập nền tảng mô hình kinh doanh cho chuỗi 1–2 cửa hàng';
    reasoning =
      'Ở giai đoạn 1–2 điểm bán đầu tiên, bạn cần nắm chắc tư duy hệ thống và bộ khung vận hành chuẩn trước khi bỏ vốn mở thêm chi nhánh mới.';
  } else if (selectedBottlenecks.length === 1) {
    const only = selectedBottlenecks[0];
    if (only === 'cx') {
      targetSlug = 'trai-nghiem-khach-hang';
      matchedPillarIndex = 0;
      headline = 'Tái thiết kế 11 bước Trải nghiệm Khách hàng (CX)';
      reasoning =
        'Tập trung gỡ dứt điểm nút thắt giữ chân khách hàng và chuẩn hóa tiêu chuẩn cứng – tiêu chuẩn mềm tại mọi điểm chạm cửa hàng.';
    } else if (only === 'inventory') {
      targetSlug = 'quan-tri-hang-hoa';
      matchedPillarIndex = 1;
      headline = 'Tối ưu tồn kho, định giá & vòng quay dòng tiền hàng hóa';
      reasoning =
        'Chuyên đề Quản trị Hàng hóa giúp thiết lập công thức dự báo nhu cầu, phân bổ tồn kho và kiểm soát thất thoát từng cửa hàng.';
    } else {
      targetSlug = 'van-hanh-noi-bo';
      matchedPillarIndex = 2;
      headline = 'Chuẩn hóa sơ đồ tổ chức, định biên công ca & lương 3P';
      reasoning =
        'Tập trung giải quyết bài toán con người và hiệu suất vận hành nội bộ để cửa hàng tự chạy theo SOP thay vì phụ thuộc chủ doanh nghiệp.';
    }
  } else if (storeScale === '20+' || (storeScale === '6-19' && selectedBottlenecks.length >= 3)) {
    targetSlug = 'combo-vip-10-tuan';
    matchedPillarIndex = 2;
    headline = 'Chuẩn hóa toàn diện quy mô lớn & Kết hợp Audit 1-1';
    reasoning =
      'Quy mô chuỗi 6–20+ điểm bán đòi hỏi đồng bộ trọn bộ SOP, kiểm soát tồn kho đa điểm và lương thưởng 3P; học Combo VIP 10 Tuần kết hợp trao đổi 1-1 để tránh sai số khi nhân rộng.';
  }

  const course =
    courses.find((c) => c.slug === targetSlug) ??
    courses.find((c) => c.isFeatured) ??
    courses[0] ??
    null;

  const savingsVnd =
    course && course.originalPriceVnd && course.originalPriceVnd > course.priceVnd
      ? course.originalPriceVnd - course.priceVnd
      : 0;

  const savingsPercent =
    course && course.originalPriceVnd && course.originalPriceVnd > course.priceVnd
      ? Math.round(((course.originalPriceVnd - course.priceVnd) / course.originalPriceVnd) * 100)
      : 0;

  const labels = RETAIL_BOTTLENECKS.filter((b) => activeSet.has(b.id)).map((b) => b.label);
  const issueText = labels.length > 0 ? labels.join('; ') : 'chuẩn hóa vận hành chuỗi toàn diện';
  const suggestedAiPrompt = `Chuỗi quy mô ${storeScale} cửa hàng đang gặp vấn đề: ${issueText}. Nên ưu tiên xử lý bước nào trước?`;

  return {
    course,
    matchedPillarIndex,
    savingsVnd,
    savingsPercent,
    headline,
    reasoning,
    suggestedAiPrompt,
  };
}

export interface PortalLessonLite {
  id: string;
  title: string;
  durationSeconds: number;
}

export interface PortalModuleLite {
  id: string;
  title: string;
  lessons: PortalLessonLite[];
}

export interface CourseProgressSummary {
  totalLessons: number;
  completedCount: number;
  percent: number;
  nextLesson: PortalLessonLite | null;
}

export function computeCourseProgressSummary(
  modules: PortalModuleLite[],
  completedLessonIds: ReadonlySet<string>
): CourseProgressSummary {
  const allLessons = modules.flatMap((m) => m.lessons);
  const totalLessons = allLessons.length;
  if (totalLessons === 0) {
    return { totalLessons: 0, completedCount: 0, percent: 0, nextLesson: null };
  }

  let completedCount = 0;
  let nextLesson: PortalLessonLite | null = null;

  for (const lesson of allLessons) {
    if (completedLessonIds.has(lesson.id)) {
      completedCount += 1;
    } else if (!nextLesson) {
      nextLesson = lesson;
    }
  }

  return {
    totalLessons,
    completedCount,
    percent: Math.round((completedCount / totalLessons) * 100),
    nextLesson: nextLesson ?? allLessons[0] ?? null,
  };
}
