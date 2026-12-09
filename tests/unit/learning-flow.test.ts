import { describe, expect, it } from 'vitest';
import { INITIAL_COURSES } from '../../src/shared/constants/company';
import {
  computeCourseProgressSummary,
  recommendCourseForDiagnostic,
} from '../../src/client/lib/learning-flow';

describe('Retail Diagnostic & Retention Progress Logic', () => {
  it('gợi ý đúng chuyên đề khi chủ chuỗi 3-5 cửa hàng chọn 1 nút thắt tồn kho', () => {
    const result = recommendCourseForDiagnostic({
      selectedBottlenecks: ['inventory'],
      storeScale: '3-5',
      courses: INITIAL_COURSES.map((c) => ({ ...c })),
    });

    expect(result.course?.slug).toBe('quan-tri-hang-hoa');
    expect(result.matchedPillarIndex).toBe(1);
    expect(result.savingsVnd).toBe(1600000);
    expect(result.suggestedAiPrompt).toContain('3-5 cửa hàng');
  });

  it('gợi ý Combo VIP 10 tuần khi có từ 2 nút thắt trở lên và tính chính xác phần trăm tiết kiệm', () => {
    const result = recommendCourseForDiagnostic({
      selectedBottlenecks: ['cx', 'salary_3p', 'inventory'],
      storeScale: '6-19',
      courses: INITIAL_COURSES.map((c) => ({ ...c })),
    });

    expect(result.course?.slug).toBe('combo-vip-10-tuan');
    expect(result.savingsVnd).toBe(5700000);
    expect(result.savingsPercent).toBe(31);
  });

  it('tính toán chính xác phần trăm tiến độ và gợi ý bài học tiếp theo chưa hoàn thành', () => {
    const modules = [
      {
        id: 'm1',
        title: 'Phần 1',
        lessons: [
          { id: 'l1', title: 'Bài 1', durationSeconds: 600 },
          { id: 'l2', title: 'Bài 2', durationSeconds: 900 },
        ],
      },
      {
        id: 'm2',
        title: 'Phần 2',
        lessons: [{ id: 'l3', title: 'Bài 3', durationSeconds: 1200 }],
      },
    ];

    const summary = computeCourseProgressSummary(modules, new Set(['l1']));
    expect(summary.totalLessons).toBe(3);
    expect(summary.completedCount).toBe(1);
    expect(summary.percent).toBe(33);
    expect(summary.nextLesson?.id).toBe('l2');
  });
});
