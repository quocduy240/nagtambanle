import type { UserRole } from '../../../../shared/constants/company';

export interface CommunityCommentEntity {
  id: string;
  threadId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  isInstructorReply: boolean;
  body: string;
  createdAt: string;
}

export interface CommunityThreadEntity {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  courseId: string | null;
  courseTitle: string | null;
  title: string;
  body: string;
  attachmentR2Key: string | null;
  isPinned: boolean;
  isResolved: boolean;
  createdAt: string;
  comments: CommunityCommentEntity[];
}

export function isInstructorBadgeRole(role: UserRole): boolean {
  return role === 'admin' || role === 'instructor';
}
