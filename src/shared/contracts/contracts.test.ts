import test from 'node:test';
import assert from 'node:assert/strict';
import { CoachingLeadRequestSchema, CreateOrderRequestSchema } from './index';

test('CreateOrderRequestSchema validates Vietnamese phone and strips spaces', () => {
  const result = CreateOrderRequestSchema.safeParse({
    courseId: 'course-combo-vip',
    customerName: 'Nguyễn Văn An',
    customerEmail: 'an@chuoi.vn',
    customerPhone: '0909 982 345',
  });
  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.customerPhone, '0909982345');
  }
});

test('CreateOrderRequestSchema rejects invalid phone number', () => {
  const result = CreateOrderRequestSchema.safeParse({
    courseId: 'course-combo-vip',
    customerName: 'Nguyễn Văn An',
    customerEmail: 'an@chuoi.vn',
    customerPhone: '12345',
  });
  assert.equal(result.success, false);
});

test('CoachingLeadRequestSchema validates storeCountRange enum and required pain point', () => {
  const valid = CoachingLeadRequestSchema.safeParse({
    fullName: 'Lê Minh Tâm',
    email: 'tam@retail.vn',
    phone: '+84909982345',
    brandName: 'Chuỗi Cà Phê Việt',
    storeCountRange: '6-19',
    painPoint: 'Đang mở rộng từ 6 lên 12 điểm bán và bị hụt chuẩn chất lượng dịch vụ.',
  });
  assert.equal(valid.success, true);
});
