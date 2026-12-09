import { relations, sql } from 'drizzle-orm';
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const utcNow = sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`;

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  phone: text('phone'),
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash'),
  role: text('role', { enum: ['admin', 'instructor', 'student'] }).notNull().default('student'),
  companyName: text('company_name'),
  storeCountRange: text('store_count_range', { enum: ['1-2', '3-5', '6-19', '20+'] }),
  avatarR2Key: text('avatar_r2_key'),
  isActive: integer('is_active').notNull().default(1),
  createdAt: text('created_at').notNull().default(utcNow),
  updatedAt: text('updated_at').notNull().default(utcNow),
});

export const authors = sqliteTable('authors', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
  slug: text('slug').notNull().unique(),
  displayName: text('display_name').notNull(),
  headline: text('headline').notNull(),
  bio: text('bio').notNull(),
  credentialsJson: text('credentials_json'),
  avatarR2Key: text('avatar_r2_key'),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
});

export const posts = sqliteTable(
  'posts',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    excerpt: text('excerpt'),
    contentHtml: text('content_html').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id),
    authorId: text('author_id')
      .notNull()
      .references(() => authors.id),
    coverR2Key: text('cover_r2_key'),
    coverAlt: text('cover_alt'),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    canonicalUrl: text('canonical_url'),
    isNoindex: integer('is_noindex').notNull().default(0),
    status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('draft'),
    publishedAt: text('published_at'),
    createdAt: text('created_at').notNull().default(utcNow),
    updatedAt: text('updated_at').notNull().default(utcNow),
  },
  (table) => [
    index('idx_posts_status_pub').on(table.status, table.publishedAt),
    index('idx_posts_category').on(table.categoryId, table.status),
  ]
);

export const redirects = sqliteTable('redirects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sourcePath: text('source_path').notNull().unique(),
  targetPath: text('target_path').notNull(),
  statusCode: integer('status_code').notNull().default(301),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const courses = sqliteTable('courses', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  tier: text('tier', { enum: ['basic', 'advanced', 'combo_vip', 'bootcamp', 'coaching'] }).notNull(),
  targetStoreRange: text('target_store_range'),
  priceVnd: integer('price_vnd').notNull().default(0),
  originalPriceVnd: integer('original_price_vnd'),
  accessDurationDays: integer('access_duration_days').notNull().default(365),
  totalLessons: integer('total_lessons').notNull().default(0),
  totalMinutes: integer('total_minutes').notNull().default(0),
  thumbnailR2Key: text('thumbnail_r2_key'),
  zaloGroupUrl: text('zalo_group_url'),
  isFeatured: integer('is_featured').notNull().default(0),
  status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('published'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const courseModules = sqliteTable('course_modules', {
  id: text('id').primaryKey(),
  courseId: text('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  sortOrder: integer('sort_order').notNull(),
  title: text('title').notNull(),
  description: text('description'),
});

export const lessons = sqliteTable('lessons', {
  id: text('id').primaryKey(),
  moduleId: text('module_id')
    .notNull()
    .references(() => courseModules.id, { onDelete: 'cascade' }),
  sortOrder: integer('sort_order').notNull(),
  title: text('title').notNull(),
  videoUrlOrStreamId: text('video_url_or_stream_id'),
  durationSeconds: integer('duration_seconds').notNull().default(0),
  resourceR2Key: text('resource_r2_key'),
  isFreePreview: integer('is_free_preview').notNull().default(0),
});

export const leadMagnets = sqliteTable('lead_magnets', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  fileR2Key: text('file_r2_key').notNull(),
  downloadCount: integer('download_count').notNull().default(0),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const orders = sqliteTable(
  'orders',
  {
    id: text('id').primaryKey(),
    orderCode: text('order_code').notNull().unique(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    courseId: text('course_id')
      .notNull()
      .references(() => courses.id),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    amountVnd: integer('amount_vnd').notNull(),
    paymentMethod: text('payment_method', { enum: ['vietqr', 'bank_transfer', 'manual'] })
      .notNull()
      .default('vietqr'),
    paymentStatus: text('payment_status', { enum: ['pending', 'paid', 'expired', 'refunded'] })
      .notNull()
      .default('pending'),
    qrUrl: text('qr_url'),
    vatInvoiceJson: text('vat_invoice_json'),
    paidAt: text('paid_at'),
    expiresAt: text('expires_at').notNull(),
    createdAt: text('created_at').notNull().default(utcNow),
  },
  (table) => [
    index('idx_orders_code').on(table.orderCode),
    index('idx_orders_email_status').on(table.customerEmail, table.paymentStatus),
  ]
);

export const paymentWebhooks = sqliteTable(
  'payment_webhooks',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id').references(() => orders.id, { onDelete: 'set null' }),
    provider: text('provider').notNull(),
    bankTxnId: text('bank_txn_id').notNull(),
    amountVnd: integer('amount_vnd').notNull(),
    transferContent: text('transfer_content'),
    rawPayload: text('raw_payload').notNull(),
    receivedAt: text('received_at').notNull().default(utcNow),
  },
  (table) => [uniqueIndex('uq_webhooks_provider_txn').on(table.provider, table.bankTxnId)]
);

export const enrollments = sqliteTable(
  'enrollments',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: text('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    orderId: text('order_id').references(() => orders.id, { onDelete: 'set null' }),
    status: text('status', { enum: ['active', 'expired', 'revoked'] }).notNull().default('active'),
    activatedAt: text('activated_at').notNull().default(utcNow),
    expiresAt: text('expires_at').notNull(),
  },
  (table) => [
    uniqueIndex('uq_enrollments_user_course').on(table.userId, table.courseId),
    index('idx_enrollments_user').on(table.userId, table.status),
  ]
);

export const lessonProgress = sqliteTable(
  'lesson_progress',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    completed: integer('completed').notNull().default(0),
    lastPositionSec: integer('last_position_sec').notNull().default(0),
    updatedAt: text('updated_at').notNull().default(utcNow),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId] })]
);

export const communityThreads = sqliteTable(
  'community_threads',
  {
    id: text('id').primaryKey(),
    courseId: text('course_id').references(() => courses.id, { onDelete: 'set null' }),
    authorUserId: text('author_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    attachmentR2Key: text('attachment_r2_key'),
    isPinned: integer('is_pinned').notNull().default(0),
    isResolved: integer('is_resolved').notNull().default(0),
    createdAt: text('created_at').notNull().default(utcNow),
    updatedAt: text('updated_at').notNull().default(utcNow),
  },
  (table) => [index('idx_threads_course').on(table.courseId, table.isPinned, table.createdAt)]
);

export const communityComments = sqliteTable('community_comments', {
  id: text('id').primaryKey(),
  threadId: text('thread_id')
    .notNull()
    .references(() => communityThreads.id, { onDelete: 'cascade' }),
  authorUserId: text('author_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  isInstructorReply: integer('is_instructor_reply').notNull().default(0),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const coachingLeads = sqliteTable('coaching_leads', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  brandName: text('brand_name'),
  storeCount: integer('store_count'),
  painPoint: text('pain_point'),
  status: text('status', { enum: ['new', 'contacted', 'scheduled', 'closed'] })
    .notNull()
    .default('new'),
  createdAt: text('created_at').notNull().default(utcNow),
});

export const aiKnowledgeDocs = sqliteTable('ai_knowledge_docs', {
  id: text('id').primaryKey(),
  sourceType: text('source_type', { enum: ['book', 'case_study', 'youtube'] }).notNull(),
  sourceUrl: text('source_url'),
  title: text('title').notNull(),
  chunkCount: integer('chunk_count').notNull().default(0),
  indexedAt: text('indexed_at').notNull().default(utcNow),
});

// Drizzle Relations
export const postsRelations = relations(posts, ({ one }) => ({
  category: one(categories, { fields: [posts.categoryId], references: [categories.id] }),
  author: one(authors, { fields: [posts.authorId], references: [authors.id] }),
}));

export const coursesRelations = relations(courses, ({ many }) => ({
  modules: many(courseModules),
  enrollments: many(enrollments),
}));

export const courseModulesRelations = relations(courseModules, ({ one, many }) => ({
  course: one(courses, { fields: [courseModules.courseId], references: [courses.id] }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one }) => ({
  module: one(courseModules, { fields: [lessons.moduleId], references: [courseModules.id] }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  course: one(courses, { fields: [orders.courseId], references: [courses.id] }),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  user: one(users, { fields: [enrollments.userId], references: [users.id] }),
  course: one(courses, { fields: [enrollments.courseId], references: [courses.id] }),
  order: one(orders, { fields: [enrollments.orderId], references: [orders.id] }),
}));

export const communityThreadsRelations = relations(communityThreads, ({ one, many }) => ({
  author: one(users, { fields: [communityThreads.authorUserId], references: [users.id] }),
  course: one(courses, { fields: [communityThreads.courseId], references: [courses.id] }),
  comments: many(communityComments),
}));

export const communityCommentsRelations = relations(communityComments, ({ one }) => ({
  thread: one(communityThreads, { fields: [communityComments.threadId], references: [communityThreads.id] }),
  author: one(users, { fields: [communityComments.authorUserId], references: [users.id] }),
}));
