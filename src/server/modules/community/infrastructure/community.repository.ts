import { desc, eq } from 'drizzle-orm';
import { INITIAL_COURSES, type UserRole } from '../../../../shared/constants/company';
import type { CreateThreadDto } from '../../../../shared/contracts/index';
import { createDb } from '../../../shared/db/client';
import { communityComments, communityThreads, users } from '../../../shared/db/schema';
import type { CommunityCourseLookup, CommunityRepository } from '../application/ports';
import type { CommunityCommentEntity, CommunityThreadEntity } from '../domain/thread.entity';

const memoryThreads: CommunityThreadEntity[] = [
  {
    id: 'thread-seed-1',
    authorId: 'user-student-demo',
    authorName: 'Trần Minh Quân',
    authorRole: 'student',
    courseId: 'course-combo-vip',
    courseTitle: 'Combo VIP Online — 10 Tuần Nâng Cấp Chuỗi',
    title: 'Cách thiết lập định biên giờ công khi cửa hàng có hai khung giờ cao điểm khác nhau?',
    body: 'Chuỗi F&B 4 điểm bán của em có khung trưa 11h30–13h30 và tối 18h30–21h00 rất đông, còn chiều vắng. Xin anh Linh hướng dẫn cách tách ca gãy để tối ưu quỹ lương mà nhân viên không nản.',
    attachmentR2Key: null,
    isPinned: true,
    isResolved: true,
    createdAt: '2026-11-28T09:15:00.000Z',
    comments: [
      {
        id: 'comment-seed-1',
        threadId: 'thread-seed-1',
        authorId: 'user-admin-linh',
        authorName: 'Nguyễn Duy Linh',
        authorRole: 'admin',
        isInstructorReply: true,
        body: 'Nguyên tắc cốt lõi là chia định mức theo số hóa đơn/giờ (transactions per labor hour). Khung 14h–17h chỉ giữ nhân sự chính làm chuẩn bị nguyên liệu & kiểm kê nhanh; kết hợp part-time linh hoạt 4 tiếng cho 2 khung đỉnh và gắn thưởng P3 theo doanh số ca.',
        createdAt: '2026-11-28T11:30:00.000Z',
      },
    ],
  },
  {
    id: 'thread-seed-2',
    authorId: 'user-student-demo',
    authorName: 'Lê Hoàng Thảo',
    authorRole: 'student',
    courseId: 'course-mat-bang',
    courseTitle: 'Tất Tần Tật Về Mặt Bằng',
    title: 'Đàm phán điều khoản trượt giá thuê 3 năm đầu cho cửa hàng góc ngã tư',
    body: 'Chủ nhà đang yêu cầu tăng giá thuê 10% mỗi năm sau năm thứ nhất. Mình có thể đưa chỉ số nào vào bảng thẩm định tài chính để thuyết phục cố định giá trong 24 tháng đầu?',
    attachmentR2Key: null,
    isPinned: false,
    isResolved: false,
    createdAt: '2026-12-02T14:20:00.000Z',
    comments: [],
  },
];

export class InMemoryCommunityRepository implements CommunityRepository, CommunityCourseLookup {
  async findCourseTitleById(courseId: string): Promise<string | null> {
    return INITIAL_COURSES.find((c) => c.id === courseId)?.title ?? null;
  }

  async listThreads(courseId?: string): Promise<CommunityThreadEntity[]> {
    const filtered = courseId
      ? memoryThreads.filter((t) => t.courseId === courseId)
      : memoryThreads;
    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async findThreadById(threadId: string): Promise<CommunityThreadEntity | null> {
    return memoryThreads.find((t) => t.id === threadId) ?? null;
  }

  async createThread(
    input: CreateThreadDto & {
      authorId: string;
      authorName: string;
      authorRole: UserRole;
      courseTitle: string | null;
    }
  ): Promise<CommunityThreadEntity> {
    const created: CommunityThreadEntity = {
      id: crypto.randomUUID(),
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      courseId: input.courseId ?? null,
      courseTitle: input.courseTitle,
      title: input.title,
      body: input.body,
      attachmentR2Key: input.attachmentR2Key ?? null,
      isPinned: false,
      isResolved: false,
      createdAt: new Date().toISOString(),
      comments: [],
    };
    memoryThreads.unshift(created);
    return created;
  }

  async addComment(input: {
    threadId: string;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    isInstructorReply: boolean;
    body: string;
  }): Promise<CommunityCommentEntity | null> {
    const thread = memoryThreads.find((t) => t.id === input.threadId);
    if (!thread) return null;

    const comment: CommunityCommentEntity = {
      id: crypto.randomUUID(),
      threadId: input.threadId,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      isInstructorReply: input.isInstructorReply,
      body: input.body,
      createdAt: new Date().toISOString(),
    };
    thread.comments.push(comment);
    if (input.isInstructorReply) {
      thread.isResolved = true;
    }
    return comment;
  }

  async moderateThread(
    threadId: string,
    patch: { isPinned?: boolean; isResolved?: boolean }
  ): Promise<CommunityThreadEntity | null> {
    const thread = memoryThreads.find((t) => t.id === threadId);
    if (!thread) return null;
    if (patch.isPinned !== undefined) thread.isPinned = patch.isPinned;
    if (patch.isResolved !== undefined) thread.isResolved = patch.isResolved;
    return { ...thread };
  }
}

export class D1CommunityRepository implements CommunityRepository {
  constructor(private readonly d1: D1Database) {}

  async listThreads(courseId?: string): Promise<CommunityThreadEntity[]> {
    const db = createDb(this.d1);
    const threadRows = courseId
      ? await db
          .select()
          .from(communityThreads)
          .where(eq(communityThreads.courseId, courseId))
          .orderBy(desc(communityThreads.isPinned), desc(communityThreads.createdAt))
      : await db
          .select()
          .from(communityThreads)
          .orderBy(desc(communityThreads.isPinned), desc(communityThreads.createdAt));

    const allComments = await db.select().from(communityComments);
    const allUsers = await db.select().from(users);
    const userMap = new Map(allUsers.map((u) => [u.id, u]));

    return threadRows.map((row) => {
      const author = userMap.get(row.authorUserId);
      const threadComments: CommunityCommentEntity[] = allComments
        .filter((c) => c.threadId === row.id)
        .map((c) => {
          const cAuthor = userMap.get(c.authorUserId);
          return {
            id: c.id,
            threadId: c.threadId,
            authorId: c.authorUserId,
            authorName: cAuthor?.fullName ?? 'Học viên',
            authorRole: cAuthor?.role ?? 'student',
            isInstructorReply: c.isInstructorReply === 1,
            body: c.body,
            createdAt: c.createdAt,
          };
        });

      return {
        id: row.id,
        authorId: row.authorUserId,
        authorName: author?.fullName ?? 'Học viên',
        authorRole: author?.role ?? 'student',
        courseId: row.courseId ?? null,
        courseTitle: INITIAL_COURSES.find((c) => c.id === row.courseId)?.title ?? null,
        title: row.title,
        body: row.body,
        attachmentR2Key: row.attachmentR2Key ?? null,
        isPinned: row.isPinned === 1,
        isResolved: row.isResolved === 1,
        createdAt: row.createdAt,
        comments: threadComments,
      };
    });
  }

  async findThreadById(threadId: string): Promise<CommunityThreadEntity | null> {
    const all = await this.listThreads();
    return all.find((t) => t.id === threadId) ?? null;
  }

  async createThread(
    input: CreateThreadDto & {
      authorId: string;
      authorName: string;
      authorRole: UserRole;
      courseTitle: string | null;
    }
  ): Promise<CommunityThreadEntity> {
    const db = createDb(this.d1);
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await db.insert(communityThreads).values({
      id,
      authorUserId: input.authorId,
      courseId: input.courseId ?? null,
      title: input.title,
      body: input.body,
      attachmentR2Key: input.attachmentR2Key ?? null,
      isPinned: 0,
      isResolved: 0,
      createdAt,
    });

    return {
      id,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      courseId: input.courseId ?? null,
      courseTitle: input.courseTitle,
      title: input.title,
      body: input.body,
      attachmentR2Key: input.attachmentR2Key ?? null,
      isPinned: false,
      isResolved: false,
      createdAt,
      comments: [],
    };
  }

  async addComment(input: {
    threadId: string;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    isInstructorReply: boolean;
    body: string;
  }): Promise<CommunityCommentEntity | null> {
    const db = createDb(this.d1);
    const existing = await db
      .select({ id: communityThreads.id })
      .from(communityThreads)
      .where(eq(communityThreads.id, input.threadId))
      .limit(1);
    if (!existing[0]) return null;

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await db.insert(communityComments).values({
      id,
      threadId: input.threadId,
      authorUserId: input.authorId,
      body: input.body,
      isInstructorReply: input.isInstructorReply ? 1 : 0,
      createdAt,
    });

    if (input.isInstructorReply) {
      await db
        .update(communityThreads)
        .set({ isResolved: 1 })
        .where(eq(communityThreads.id, input.threadId));
    }

    return {
      id,
      threadId: input.threadId,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      isInstructorReply: input.isInstructorReply,
      body: input.body,
      createdAt,
    };
  }

  async moderateThread(
    threadId: string,
    patch: { isPinned?: boolean; isResolved?: boolean }
  ): Promise<CommunityThreadEntity | null> {
    const db = createDb(this.d1);
    await db
      .update(communityThreads)
      .set({
        ...(patch.isPinned !== undefined ? { isPinned: patch.isPinned ? 1 : 0 } : {}),
        ...(patch.isResolved !== undefined ? { isResolved: patch.isResolved ? 1 : 0 } : {}),
      })
      .where(eq(communityThreads.id, threadId));
    return this.findThreadById(threadId);
  }
}
