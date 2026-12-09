import type { UserRole } from '../../../../shared/constants/company';
import type { CreateCommentDto, CreateThreadDto } from '../../../../shared/contracts/index';
import type { CommunityCommentEntity, CommunityThreadEntity } from '../domain/thread.entity';

export interface CommunityRepository {
  listThreads(courseId?: string): Promise<CommunityThreadEntity[]>;
  findThreadById(threadId: string): Promise<CommunityThreadEntity | null>;
  createThread(
    input: CreateThreadDto & {
      authorId: string;
      authorName: string;
      authorRole: UserRole;
      courseTitle: string | null;
    }
  ): Promise<CommunityThreadEntity>;
  addComment(input: {
    threadId: string;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    isInstructorReply: boolean;
    body: string;
  }): Promise<CommunityCommentEntity | null>;
  moderateThread(
    threadId: string,
    patch: { isPinned?: boolean; isResolved?: boolean }
  ): Promise<CommunityThreadEntity | null>;
}

export interface CommunityCourseLookup {
  findCourseTitleById(courseId: string): Promise<string | null>;
}
