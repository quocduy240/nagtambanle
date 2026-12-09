import { z } from 'zod';
import {
  COURSE_TIERS,
  ORDER_STATUSES,
  STORE_COUNT_RANGES,
} from '../constants/company';

const vietnamesePhoneRegex = /^(0|\+84)[0-9]{8,10}$/;

export const CourseFilterSchema = z.object({
  tier: z.enum(COURSE_TIERS).optional(),
  q: z.string().trim().max(120).optional(),
});
export type CourseFilterDto = z.infer<typeof CourseFilterSchema>;

export const CourseSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  tier: z.enum(COURSE_TIERS),
  targetStoreRange: z.string(),
  priceVnd: z.number().int().nonnegative(),
  originalPriceVnd: z.number().int().nonnegative().nullable(),
  accessDurationDays: z.number().int().positive(),
  totalLessons: z.number().int().nonnegative(),
  totalMinutes: z.number().int().nonnegative(),
  isFeatured: z.boolean(),
});
export type CourseSummaryDto = z.infer<typeof CourseSummarySchema>;

export const CreateOrderRequestSchema = z.object({
  courseId: z.string().min(1, 'Vui lòng chọn khóa học'),
  customerName: z.string().trim().min(2, 'Vui lòng nhập họ và tên đầy đủ'),
  customerEmail: z.string().trim().email('Email không đúng định dạng'),
  customerPhone: z
    .string()
    .trim()
    .transform((val) => val.replace(/\s+/g, ''))
    .refine((val) => vietnamesePhoneRegex.test(val), {
      message: 'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0909982345)',
    }),
});
export type CreateOrderRequestDto = z.infer<typeof CreateOrderRequestSchema>;

export const OrderCreatedSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  courseId: z.string(),
  courseTitle: z.string(),
  customerName: z.string(),
  customerEmail: z.string(),
  customerPhone: z.string(),
  amountVnd: z.number().int().nonnegative(),
  paymentStatus: z.enum(ORDER_STATUSES),
  qrUrl: z.string(),
  expiresAt: z.string(),
});
export type OrderCreatedDto = z.infer<typeof OrderCreatedSchema>;

export const CoachingLeadRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên'),
  email: z.string().trim().email('Email không đúng định dạng'),
  phone: z
    .string()
    .trim()
    .transform((val) => val.replace(/\s+/g, ''))
    .refine((val) => vietnamesePhoneRegex.test(val), {
      message: 'Số điện thoại Việt Nam không hợp lệ',
    }),
  brandName: z.string().trim().min(1, 'Vui lòng nhập tên thương hiệu / chuỗi'),
  storeCountRange: z.enum(STORE_COUNT_RANGES),
  painPoint: z.string().trim().min(10, 'Vui lòng mô tả ngắn bài toán chuỗi đang gặp (tối thiểu 10 ký tự)'),
});
export type CoachingLeadRequestDto = z.infer<typeof CoachingLeadRequestSchema>;

export const AuthOtpRequestSchema = z.object({
  email: z.string().trim().email('Email không đúng định dạng'),
});
export type AuthOtpRequestDto = z.infer<typeof AuthOtpRequestSchema>;

export const AuthOtpVerifySchema = z.object({
  email: z.string().trim().email('Email không đúng định dạng'),
  otpCode: z.string().trim().regex(/^\d{6}$/, 'Mã OTP phải gồm 6 chữ số'),
});
export type AuthOtpVerifyDto = z.infer<typeof AuthOtpVerifySchema>;

export const AiAdvisorQuerySchema = z.object({
  question: z.string().trim().min(5, 'Vui lòng nhập câu hỏi cụ thể hơn').max(1000),
  storeCountRange: z.enum(STORE_COUNT_RANGES).optional(),
});
export type AiAdvisorQueryDto = z.infer<typeof AiAdvisorQuerySchema>;

export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  architecture: z.string(),
  environment: z.string(),
  modules: z.array(z.string()),
  timestamp: z.string(),
});
export type HealthResponseDto = z.infer<typeof HealthResponseSchema>;
