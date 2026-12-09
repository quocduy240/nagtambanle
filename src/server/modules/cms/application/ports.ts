import type { UpsertPostDto } from '../../../../shared/contracts/index';
import type { AuthorEntity, LeadMagnetEntity, PostEntity } from '../domain/post.entity';

export interface RedirectRule {
  id: number;
  sourcePath: string;
  targetPath: string;
  statusCode: 301 | 302;
}

export interface CmsRepository {
  listPublishedPosts(categorySlug?: string): Promise<PostEntity[]>;
  listAllPosts(): Promise<PostEntity[]>;
  findPostBySlug(slug: string): Promise<PostEntity | null>;
  findAuthorBySlug(slug: string): Promise<AuthorEntity | null>;
  upsertPost(dto: UpsertPostDto & { generatedSlug: string }): Promise<PostEntity>;
  listRedirects(): Promise<RedirectRule[]>;
  upsertRedirect(rule: Omit<RedirectRule, 'id'>): Promise<RedirectRule>;
  listLeadMagnets(): Promise<LeadMagnetEntity[]>;
  claimLeadMagnet(slug: string): Promise<LeadMagnetEntity | null>;
}

export interface CmsCache {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  invalidate(key: string): Promise<void>;
}

export interface MediaStorage {
  putObject(key: string, data: ArrayBuffer, contentType: string): Promise<void>;
  getObject(key: string): Promise<{ body: ReadableStream | ArrayBuffer; contentType: string } | null>;
}
