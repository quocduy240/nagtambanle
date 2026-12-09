import { Hono } from 'hono';
import { AiAdvisorContracts } from '../../../../shared/contracts/index';
import { FunnelTracker } from '../../../shared/analytics/funnel-tracker';
import { ValidationError } from '../../../shared/errors/app-error';
import { requireAuth, requireRole } from '../../../shared/middleware/auth';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { KvRateLimiter } from '../../auth/infrastructure/kv-otp.store';
import { CloudflareTurnstileVerifier } from '../../auth/infrastructure/turnstile.verifier';
import { D1CourseRepository, InMemoryCourseRepository } from '../../courses/infrastructure/course.repository';
import {
  AskRetailAdvisorUseCase,
  DraftSeoPostFromTranscriptUseCase,
  IndexKnowledgeDocumentUseCase,
} from '../application/use-cases';
import { GeminiLlmAdapter } from '../infrastructure/gemini-llm.adapter';
import {
  CloudflareVectorizeAdapter,
  D1KnowledgeDocRepository,
} from '../infrastructure/vectorize-index.adapter';

export const aiAdvisorRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
export const adminAiRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

aiAdvisorRoutes.get('/status', (c) => {
  return c.json({
    module: 'ai-advisor',
    ready: true,
    ragIndexBound: Boolean(c.env.RETAIL_KNOWLEDGE_INDEX),
    geminiConfigured: Boolean(c.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY),
  });
});

aiAdvisorRoutes.post('/ask', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AiAdvisorContracts.AskSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Câu hỏi tư vấn chưa hợp lệ', parsed.error.flatten());
  }

  const courseRepo = c.env.DB
    ? new D1CourseRepository(c.env.DB)
    : new InMemoryCourseRepository();

  const useCase = new AskRetailAdvisorUseCase(
    new CloudflareVectorizeAdapter(c.env.RETAIL_KNOWLEDGE_INDEX),
    new GeminiLlmAdapter(c.env.GEMINI_API_KEY),
    courseRepo,
    new KvRateLimiter(c.env.CACHE_KV),
    new CloudflareTurnstileVerifier(c.env.TURNSTILE_SECRET_KEY),
    new FunnelTracker(c.env.FUNNEL_METRICS)
  );

  const recommendation = await useCase.execute({
    question: parsed.data.question,
    storeCountRange: parsed.data.storeCountRange,
    turnstileToken: parsed.data.turnstileToken,
    clientIp: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
  });

  return c.json({ ok: true, item: recommendation });
});

adminAiRoutes.use('*', requireAuth, requireRole('admin', 'instructor'));

adminAiRoutes.get('/docs', async (c) => {
  const items = await new D1KnowledgeDocRepository(c.env.DB).listDocs();
  return c.json({ items });
});

adminAiRoutes.post('/index-doc', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AiAdvisorContracts.IndexDocSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Dữ liệu tài liệu nạp RAG không hợp lệ', parsed.error.flatten());
  }

  const saved = await new IndexKnowledgeDocumentUseCase(
    new CloudflareVectorizeAdapter(c.env.RETAIL_KNOWLEDGE_INDEX),
    new GeminiLlmAdapter(c.env.GEMINI_API_KEY),
    new D1KnowledgeDocRepository(c.env.DB)
  ).execute(parsed.data);

  return c.json({ ok: true, item: saved }, 201);
});

adminAiRoutes.post('/draft-from-transcript', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AiAdvisorContracts.DraftFromTranscriptSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Dữ liệu transcript video chưa hợp lệ', parsed.error.flatten());
  }

  const draft = await new DraftSeoPostFromTranscriptUseCase(
    new GeminiLlmAdapter(c.env.GEMINI_API_KEY)
  ).execute(parsed.data);

  return c.json({ ok: true, item: draft });
});
