import { describe, expect, it } from 'vitest';
import { calculateExpiryDate } from '../../src/server/modules/courses/domain/enrollment.entity';

describe('Enrollment Domain (calculateExpiryDate)', () => {
  it('tính ngày hết hạn mới từ thời điểm hiện tại nếu học viên chưa có gói còn hạn', () => {
    const now = new Date('2026-12-01T00:00:00.000Z');
    const result = calculateExpiryDate(null, 365, now);
    expect(result).toBe('2027-12-01T00:00:00.000Z');
  });

  it('cộng dồn ngày gia hạn vào ngày hết hạn hiện tại nếu khóa học vẫn còn hạn', () => {
    const now = new Date('2026-12-01T00:00:00.000Z');
    const currentExpiry = '2027-01-01T00:00:00.000Z';
    const result = calculateExpiryDate(currentExpiry, 30, now);
    expect(result).toBe('2027-01-31T00:00:00.000Z');
  });

  it('không cộng dồn từ quá khứ nếu gói cũ đã hết hạn trước thời điểm hiện tại', () => {
    const now = new Date('2026-12-01T00:00:00.000Z');
    const expiredAt = '2026-06-01T00:00:00.000Z';
    const result = calculateExpiryDate(expiredAt, 365, now);
    expect(result).toBe('2027-12-01T00:00:00.000Z');
  });
});
