import type { UserRole } from '../../../../shared/constants/company';
import type { CreateCommentDto, CreateThreadDto } from '../../../../shared/contracts/index';
import { NotFoundError } from '../../../shared/errors/app-error';
import {
  isInstructorBadgeRole,
  type CommunityCommentEntity,
  type CommunityThreadEntity,
} from '../domain/thread.entity';
import type { CommunityCourseLookup, CommunityRepository } from './ports';

export class ListCommunityThreadsUseCase {
  constructor(private readonly repo: CommunityRepository) {}

  async execute(courseId?: string): Promise<CommunityThreadEntity[]> {
    return this.repo.listThreads(courseId);
  }
}

export class CreateCommunityThreadUseCase {
  constructor(
    private readonly repo: CommunityRepository,
    private readonly courseLookup: CommunityCourseLookup
  ) {}

  async execute(input: {
    dto: CreateThreadDto;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
  }): Promise<CommunityThreadEntity> {
    const courseTitle = input.dto.courseId
      ? await this.courseLookup.findCourseTitleById(input.dto.courseId)
      : null;

    return this.repo.createThread({
      ...input.dto,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      courseTitle,
    });
  }
}

export class AddCommunityCommentUseCase {
  constructor(private readonly repo: CommunityRepository) {}

  async execute(input: {
    threadId: string;
    dto: CreateCommentDto;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
  }): Promise<CommunityCommentEntity> {
    const isInstructorReply = isInstructorBadgeRole(input.authorRole);
    const created = await this.repo.addComment({
      threadId: input.threadId,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      isInstructorReply,
      body: input.dto.body,
    });

    if (!created) {
      throw new NotFoundError('Không tìm thấy chủ đề thảo luận yêu cầu');
    }
    return created;
  }
}

export class ModerateCommunityThreadUseCase {
  constructor(private readonly repo: CommunityRepository) {}

  async execute(
    threadId: string,
    patch: { isPinned?: boolean; isResolved?: boolean }
  ): Promise<CommunityThreadEntity> {
    const updated = await this.repo.moderateThread(threadId, patch);
    if (!updated) {
      throw new NotFoundError('Không tìm thấy bài hỏi đáp cần cập nhật');
    }
    return updated;
  }
}
