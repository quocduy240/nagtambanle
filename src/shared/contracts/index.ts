import { z } from 'zod';
import {
  COACHING_LEAD_STATUSES,
  COURSE_TIERS,
  ORDER_STATUSES,
  STORE_COUNT_RANGES,
  USER_ROLES,
} from '../constants/company';

const vietnamesePhoneRegex = /^(0|\+84)[0-9]{8,10}$/;
const taxIdRegex = /^[0-9]{10}(-[0-9]{3})?$/;

export const VatInvoiceSchema = z.object({
  companyName: z.string().trim().min(2, 'Vui lòng nhập tên công ty xuất hóa đơn'),
  taxId: z.string().trim().regex(taxIdRegex, 'Mã số thuế gồm 10 hoặc 13 chữ số'),
  companyAddress: z.string().trim().min(5, 'Vui lòng nhập địa chỉ công ty'),
  invoiceEmail: z.string().trim().email('Email nhận hóa đơn không hợp lệ').optional(),
});
export type VatInvoiceDto = z.infer<typeof VatInvoiceSchema>;

export const AuthContracts = {
  RequestOtpSchema: z.object({
    email: z.string().trim().email('Email không đúng định dạng'),
    turnstileToken: z.string().optional(),
  }),
  VerifyOtpSchema: z.object({
    email: z.string().trim().email('Email không đúng định dạng'),
    otpCode: z.string().trim().regex(/^\d{6}$/, 'Mã OTP phải gồm 6 chữ số'),
  }),
  UserProfileSchema: z.object({
    id: z.string(),
    email: z.string().email(),
    fullName: z.string(),
    phone: z.string().nullable().optional(),
    role: z.enum(USER_ROLES),
    companyName: z.string().nullable().optional(),
    storeCountRange: z.enum(STORE_COUNT_RANGES).nullable().optional(),
  }),
};
export type AuthOtpRequestDto = z.infer<typeof AuthContracts.RequestOtpSchema>;
export type AuthOtpVerifyDto = z.infer<typeof AuthContracts.VerifyOtpSchema>;
export type AuthUserProfileDto = z.infer<typeof AuthContracts.UserProfileSchema>;

export const CourseContracts = {
  FilterSchema: z.object({
    tier: z.enum(COURSE_TIERS).optional(),
    q: z.string().trim().max(120).optional(),
  }),
  SummarySchema: z.object({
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
    zaloGroupUrl: z.string().nullable().optional(),
    isFeatured: z.boolean(),
  }),
  UpdateCourseSchema: z.object({
    title: z.string().trim().min(3).optional(),
    subtitle: z.string().trim().optional(),
    priceVnd: z.number().int().nonnegative().optional(),
    originalPriceVnd: z.number().int().nonnegative().nullable().optional(),
    accessDurationDays: z.number().int().positive().optional(),
    zaloGroupUrl: z.string().trim().url('Link nhóm Zalo không hợp lệ').nullable().optional(),
  }),
  LessonProgressUpdateSchema: z.object({
    lessonId: z.string().min(1),
    completed: z.boolean(),
    lastPositionSec: z.number().int().nonnegative().default(0),
  }),
};
export type CourseFilterDto = z.infer<typeof CourseContracts.FilterSchema>;
export type CourseSummaryDto = z.infer<typeof CourseContracts.SummarySchema>;
export type CourseUpdateDto = z.infer<typeof CourseContracts.UpdateCourseSchema>;

export const OrderContracts = {
  CreateVietQROrderSchema: z.object({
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
    vatInvoice: VatInvoiceSchema.optional(),
    turnstileToken: z.string().optional(),
  }),
  OrderDtoSchema: z.object({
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
    wsUrl: z.string().optional(),
    vatInvoice: VatInvoiceSchema.nullable().optional(),
    paidAt: z.string().nullable().optional(),
    expiresAt: z.string(),
    createdAt: z.string().optional(),
  }),
  SePayWebhookSchema: z.object({
    id: z.union([z.string(), z.number()]).transform(String),
    gateway: z.string().default('VietinBank'),
    transactionDate: z.string().optional(),
    accountNumber: z.string().optional(),
    content: z.string().default(''),
    transferType: z.enum(['in', 'out']).default('in'),
    transferAmount: z.number().int().nonnegative(),
    referenceCode: z.string().optional(),
  }),
};
export type CreateOrderRequestDto = z.infer<typeof OrderContracts.CreateVietQROrderSchema>;
export type OrderCreatedDto = z.infer<typeof OrderContracts.OrderDtoSchema>;
export type SePayWebhookPayloadDto = z.infer<typeof OrderContracts.SePayWebhookSchema>;

export const CmsContracts = {
  UpsertPostSchema: z.object({
    id: z.string().optional(),
    slug: z.string().trim().min(2).optional(),
    title: z.string().trim().min(5, 'Tiêu đề bài viết cần ít nhất 5 ký tự'),
    excerpt: z.string().trim().max(500).optional(),
    contentHtml: z.string().trim().min(20, 'Nội dung bài viết quá ngắn'),
    categoryId: z.string().min(1),
    authorId: z.string().default('author-nguyen-duy-linh'),
    coverR2Key: z.string().optional(),
    coverAlt: z.string().trim().min(3, 'Bắt buộc nhập mô tả Alt ảnh chuẩn SEO').optional(),
    seoTitle: z.string().trim().max(160).optional(),
    seoDescription: z.string().trim().max(320).optional(),
    isNoindex: z.boolean().default(false),
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
  }),
  UpsertRedirectSchema: z.object({
    sourcePath: z.string().trim().startsWith('/'),
    targetPath: z.string().trim().startsWith('/'),
    statusCode: z.number().int().refine((v) => v === 301 || v === 302).default(301),
  }),
  ClaimLeadMagnetSchema: z.object({
    fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên'),
    email: z.string().trim().email('Email không đúng định dạng'),
    phone: z
      .string()
      .trim()
      .transform((val) => val.replace(/\s+/g, ''))
      .refine((val) => vietnamesePhoneRegex.test(val), {
        message: 'Số điện thoại không hợp lệ',
      })
      .optional(),
  }),
};
export type UpsertPostDto = z.infer<typeof CmsContracts.UpsertPostSchema>;
export type ClaimLeadMagnetDto = z.infer<typeof CmsContracts.ClaimLeadMagnetSchema>;

export const CrmContracts = {
  CoachingLeadRequestSchema: z.object({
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
    painPoint: z
      .string()
      .trim()
      .min(10, 'Vui lòng mô tả ngắn bài toán chuỗi đang gặp (tối thiểu 10 ký tự)'),
    turnstileToken: z.string().optional(),
  }),
  UpdateLeadStatusSchema: z.object({
    status: z.enum(COACHING_LEAD_STATUSES),
  }),
};
export type CoachingLeadRequestDto = z.infer<typeof CrmContracts.CoachingLeadRequestSchema>;

export const CommunityContracts = {
  CreateThreadSchema: z.object({
    courseId: z.string().nullable().optional(),
    title: z.string().trim().min(5, 'Tiêu đề câu hỏi tối thiểu 5 ký tự').max(200),
    body: z.string().trim().min(10, 'Nội dung câu hỏi tối thiểu 10 ký tự').max(5000),
    attachmentR2Key: z.string().optional(),
  }),
  CreateCommentSchema: z.object({
    body: z.string().trim().min(2, 'Nội dung phản hồi tối thiểu 2 ký tự').max(3000),
  }),
  ModerateThreadSchema: z.object({
    isPinned: z.boolean().optional(),
    isResolved: z.boolean().optional(),
  }),
};
export type CreateThreadDto = z.infer<typeof CommunityContracts.CreateThreadSchema>;
export type CreateCommentDto = z.infer<typeof CommunityContracts.CreateCommentSchema>;

export const AiAdvisorContracts = {
  AskSchema: z.object({
    question: z.string().trim().min(5, 'Vui lòng nhập câu hỏi cụ thể hơn').max(1000),
    storeCountRange: z.enum(STORE_COUNT_RANGES).optional(),
    turnstileToken: z.string().optional(),
  }),
  IndexDocSchema: z.object({
    sourceType: z.enum(['book', 'case_study', 'youtube']),
    sourceUrl: z.string().trim().optional(),
    title: z.string().trim().min(3, 'Vui lòng nhập tiêu đề tài liệu'),
    content: z.string().trim().min(50, 'Nội dung tài liệu cần tối thiểu 50 ký tự'),
  }),
  DraftFromTranscriptSchema: z.object({
    videoTitle: z.string().trim().min(5, 'Vui lòng nhập tiêu đề video'),
    youtubeUrl: z.string().trim().url('URL YouTube không hợp lệ').optional(),
    transcript: z.string().trim().min(50, 'Transcript cần tối thiểu 50 ký tự'),
    categoryId: z.string().default('cat-case-study'),
  }),
};
export type AiAdvisorQueryDto = z.infer<typeof AiAdvisorContracts.AskSchema>;
export type AiIndexDocDto = z.infer<typeof AiAdvisorContracts.IndexDocSchema>;
export type AiDraftFromTranscriptDto = z.infer<typeof AiAdvisorContracts.DraftFromTranscriptSchema>;

export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  architecture: z.string(),
  environment: z.string(),
  checks: z.object({
    d1: z.enum(['connected', 'local_fallback']),
    kv: z.enum(['connected', 'local_fallback']),
  }),
  modules: z.array(z.string()),
  timestamp: z.string(),
});
export type HealthResponseDto = z.infer<typeof HealthResponseSchema>;

// Backwards-compatible flat schema exports
export const CourseFilterSchema = CourseContracts.FilterSchema;
export const CourseSummarySchema = CourseContracts.SummarySchema;
export const CreateOrderRequestSchema = OrderContracts.CreateVietQROrderSchema;
export const OrderCreatedSchema = OrderContracts.OrderDtoSchema;
export const CoachingLeadRequestSchema = CrmContracts.CoachingLeadRequestSchema;
export const AuthOtpRequestSchema = AuthContracts.RequestOtpSchema;
export const AuthOtpVerifySchema = AuthContracts.VerifyOtpSchema;
export const AiAdvisorQuerySchema = AiAdvisorContracts.AskSchema;
