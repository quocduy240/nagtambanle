import { useEffect, useState } from 'react';
import { ArrowLeft, UserCheck } from 'lucide-react';
import { FOUNDER_PROFILE } from '../../shared/constants/company';
import { useRouter } from '../app/Router';

interface PostDetail {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  categoryName: string;
  publishedAt: string | null;
}

function sanitizeSafeArticleHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

export function PostDetailPage({ slug }: { slug: string }) {
  const { navigate } = useRouter();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadPost() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/cms/posts/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          throw new Error('Không tìm thấy bài viết yêu cầu');
        }
        const data = (await res.json()) as { item?: PostDetail };
        if (!cancelled && data.item) {
          setPost(data.item);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Lỗi tải bài viết');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadPost();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="text-sm text-slate-600">Đang tải bài viết...</p>
      </section>
    );
  }

  if (error || !post) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error ?? 'Bài viết không tồn tại.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/kien-thuc')}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại Thư viện Kiến thức
        </button>
      </section>
    );
  }

  const safeHtml = sanitizeSafeArticleHtml(post.contentHtml);

  return (
    <article className="bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/kien-thuc')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Thư viện Kiến thức
        </button>

        <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-amber-800">{post.categoryName}</span>
          {post.publishedAt && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString('vi-VN')}
              </time>
            </>
          )}
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">{post.excerpt}</p>

        <div
          className="prose prose-slate mt-8 max-w-none space-y-4 rounded-xl border border-stone-200 bg-white p-6 text-sm leading-7 text-slate-800 sm:p-8"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        {/* E-E-A-T Author Credentials Box */}
        <aside className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>Tác giả chuyên môn</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
            {FOUNDER_PROFILE.name} — {FOUNDER_PROFILE.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{FOUNDER_PROFILE.headline}</p>
          <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
            {FOUNDER_PROFILE.credentials.slice(0, 6).map((cred) => (
              <li key={cred}>· {cred}</li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}
