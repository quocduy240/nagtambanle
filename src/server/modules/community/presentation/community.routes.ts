import { Hono } from 'hono';
import { CommunityContracts } from '../../../../shared/contracts/index';
import { ValidationError } from '../../../shared/errors/app-error';
import { requireAuth, requireRole } from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { UploadMediaUseCase } from '../../cms/application/use-cases';
import { R2MediaStorage } from '../../cms/infrastructure/cms.repository';
import {
  AddCommunityCommentUseCase,
  CreateCommunityThreadUseCase,
  ListCommunityThreadsUseCase,
  ModerateCommunityThreadUseCase,
} from '../application/use-cases';
import {
  D1CommunityRepository,
  InMemoryCommunityRepository,
} from '../infrastructure/community.repository';

export const communityRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
export const adminCommunityRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const lookup = new InMemoryCommunityRepository();

function resolveCommunityRepo(env: AppBindings) {
  return env.DB ? new D1CommunityRepository(env.DB) : lookup;
}

communityRoutes.get('/status', (c) => {
  return c.json({ module: 'community', ready: true });
});

communityRoutes.use('/threads*', requireAuth);
communityRoutes.use('/attachments', requireAuth);

communityRoutes.get('/threads', async (c) => {
  const courseId = c.req.query('courseId') || undefined;
  const items = await new ListCommunityThreadsUseCase(resolveCommunityRepo(c.env)).execute(
    courseId
  );
  return c.json({ items });
});

communityRoutes.post('/threads', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CommunityContracts.CreateThreadSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Nội dung câu hỏi chưa hợp lệ', parsed.error.flatten());
  }

  const created = await new CreateCommunityThreadUseCase(
    resolveCommunityRepo(c.env),
    lookup
  ).execute({
    dto: parsed.data,
    authorId: c.get('userId')!,
    authorName: c.get('userName') ?? 'Học viên',
    authorRole: c.get('userRole') ?? 'student',
  });

  return c.json({ ok: true, item: created }, 201);
});

communityRoutes.post('/threads/:id/comments', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CommunityContracts.CreateCommentSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Nội dung phản hồi chưa hợp lệ', parsed.error.flatten());
  }

  const comment = await new AddCommunityCommentUseCase(resolveCommunityRepo(c.env)).execute({
    threadId: c.req.param('id'),
    dto: parsed.data,
    authorId: c.get('userId')!,
    authorName: c.get('userName') ?? 'Học viên',
    authorRole: c.get('userRole') ?? 'student',
  });

  return c.json({ ok: true, item: comment }, 201);
});

communityRoutes.post('/attachments', async (c) => {
  const formData = await c.req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || !(file instanceof File)) {
    throw new ValidationError('Vui lòng chọn file đính kèm hợp lệ');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new ValidationError('Dung lượng tệp đính kèm tối đa 5MB');
  }

  const uploaded = await new UploadMediaUseCase(new R2MediaStorage(c.env.STORAGE)).execute({
    fileName: file.name,
    contentType: file.type || 'application/octet-stream',
    bytes: await file.arrayBuffer(),
  });

  return c.json({ ok: true, ...uploaded }, 201);
});

adminCommunityRoutes.use('*', requireAuth, requireRole('admin', 'instructor'));

adminCommunityRoutes.patch('/threads/:id', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CommunityContracts.ModerateThreadSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Trạng thái kiểm duyệt không hợp lệ', parsed.error.flatten());
  }

  const updated = await new ModerateCommunityThreadUseCase(resolveCommunityRepo(c.env)).execute(
    c.req.param('id'),
    parsed.data
  );

  return c.json({ ok: true, item: updated });
});
