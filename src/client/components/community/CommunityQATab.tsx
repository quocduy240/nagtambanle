import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Award, CheckCircle2, Paperclip, Pin, Send } from 'lucide-react';
import { INITIAL_COURSES } from '../../../shared/constants/company';
import { useAuth } from '../../app/AuthContext';

interface CommentItem {
  id: string;
  authorName: string;
  isInstructorReply: boolean;
  body: string;
  createdAt: string;
}

interface ThreadItem {
  id: string;
  authorName: string;
  courseId: string | null;
  courseTitle: string | null;
  title: string;
  body: string;
  attachmentR2Key: string | null;
  isPinned: boolean;
  isResolved: boolean;
  createdAt: string;
  comments: CommentItem[];
}

interface CommunityQATabProps {
  initialTitle?: string;
  initialCourseId?: string;
}

export function CommunityQATab({ initialTitle, initialCourseId }: CommunityQATabProps) {
  const { authFetch } = useAuth();
  const [threads, setThreads] = useState<ThreadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState(initialTitle ?? '');
  const [body, setBody] = useState('');
  const [courseId, setCourseId] = useState<string>(initialCourseId ?? INITIAL_COURSES[5]?.id ?? '');
  const [attachmentKey, setAttachmentKey] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialTitle) {
      setTitle(initialTitle);
    }
    if (initialCourseId) {
      setCourseId(initialCourseId);
    }
  }, [initialTitle, initialCourseId]);

  const loadThreads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/community/threads');
      if (!res.ok) return;
      const data = (await res.json()) as { items?: ThreadItem[] };
      if (Array.isArray(data.items)) {
        setThreads(data.items);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  async function handleFileUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await authFetch('/api/community/attachments', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as { r2Key?: string; message?: string };
      if (!res.ok || !data.r2Key) {
        setError(data.message ?? 'Không thể tải tệp đính kèm.');
        return;
      }
      setAttachmentKey(data.r2Key);
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateThread(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await authFetch('/api/community/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: courseId || null,
          title,
          body,
          ...(attachmentKey ? { attachmentR2Key: attachmentKey } : {}),
        }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(data.message ?? 'Không thể đăng câu hỏi.');
        return;
      }
      setTitle('');
      setBody('');
      setAttachmentKey('');
      await loadThreads();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(threadId: string) {
    const text = (replyDrafts[threadId] ?? '').trim();
    if (text.length < 2) return;
    const res = await authFetch(`/api/community/threads/${threadId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: text }),
    });
    if (res.ok) {
      setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
      await loadThreads();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleCreateThread}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5"
        >
          <p className="text-xs font-semibold text-amber-800">Đặt câu hỏi hoặc nộp bài thực hành</p>
          <div>
            <label htmlFor="qa-course" className="block text-xs font-semibold text-slate-800">
              Chuyên đề liên quan
            </label>
            <select
              id="qa-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
            >
              <option value="">Thảo luận chung toàn chuỗi</option>
              {INITIAL_COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="qa-title" className="block text-xs font-semibold text-slate-800">
              Tiêu đề tình huống thực tế
            </label>
            <input
              id="qa-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Cách tính định biên công ca cho cửa hàng 80m2..."
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="qa-body" className="block text-xs font-semibold text-slate-800">
              Mô tả chi tiết bối cảnh &amp; số liệu chuỗi
            </label>
            <textarea
              id="qa-body"
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Chia sẻ số lượng cửa hàng, doanh thu bình quân hoặc bảng SOP bạn đang áp dụng..."
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <Paperclip className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span>{uploading ? 'Đang tải file lên R2...' : 'Đính kèm bài tập / file mẫu (tối đa 5MB)'}</span>
              <input
                type="file"
                className="sr-only"
                onChange={(e) => void handleFileUpload(e.target.files?.[0] ?? null)}
              />
            </label>
            {attachmentKey && (
              <p className="mt-1 font-mono text-[11px] text-emerald-800">
                Đã đính kèm: {attachmentKey}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Đang đăng câu hỏi...' : 'Đăng câu hỏi lên Cộng đồng'}
          </button>
        </form>
      </div>

      <div className="space-y-4 lg:col-span-7">
        {loading ? (
          <p className="text-sm text-slate-600">Đang tải thảo luận cộng đồng...</p>
        ) : threads.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-slate-600">
            Chưa có chủ đề nào được đăng. Hãy đặt câu hỏi đầu tiên bên trái.
          </div>
        ) : (
          threads.map((thread) => (
            <article
              key={thread.id}
              className="rounded-xl border border-stone-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {thread.isPinned && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                    <Pin className="h-3 w-3" aria-hidden="true" />
                    Ghim
                  </span>
                )}
                {thread.isResolved && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Đã giải đáp
                  </span>
                )}
                <span className="font-semibold text-slate-700">{thread.authorName}</span>
                {thread.courseTitle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{thread.courseTitle}</span>
                  </>
                )}
              </div>

              <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                {thread.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{thread.body}</p>

              {thread.attachmentR2Key && (
                <a
                  href={`/media/${thread.attachmentR2Key}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline"
                >
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xem file đính kèm R2</span>
                </a>
              )}

              {thread.comments.length > 0 && (
                <div className="mt-4 space-y-2.5 border-t border-stone-200 pt-3">
                  {thread.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className={`rounded-lg p-3 text-xs ${
                        comment.isInstructorReply
                          ? 'border border-amber-300 bg-amber-50/70'
                          : 'bg-stone-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">{comment.authorName}</span>
                        {comment.isInstructorReply && (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                            <Award className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                            Phản hồi từ Chuyên gia Nguyễn Duy Linh
                          </span>
                        )}
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-700">{comment.body}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center gap-2 border-t border-stone-200 pt-3">
                <input
                  type="text"
                  value={replyDrafts[thread.id] ?? ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                  }
                  placeholder="Viết góc nhìn hoặc câu trả lời..."
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleReply(thread.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Send className="h-3 w-3" aria-hidden="true" />
                  <span>Gửi</span>
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
