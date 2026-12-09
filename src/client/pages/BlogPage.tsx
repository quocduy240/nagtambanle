import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { FOUNDER_PROFILE } from '../../shared/constants/company';
import { useRouter } from '../app/Router';

interface PostListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categoryId: string;
  categoryName: string;
  publishedAt: string | null;
}

const CATEGORIES = [
  { id: '', label: 'Tất cả bài viết' },
  { id: 'cat-case-study', label: 'Case Study' },
  { id: 'cat-cx', label: 'Trải nghiệm Khách hàng' },
  { id: 'cat-van-hanh', label: 'Vận hành & Hàng hóa' },
] as const;

export function BlogPage() {
  const { navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadPosts() {
      setLoading(true);
      try {
        const url = selectedCategory
          ? `/api/cms/posts?category=${encodeURIComponent(selectedCategory)}`
          : '/api/cms/posts';
        const res = await fetch(url);
        if (!res.ok) return;
        const data = (await res.json()) as { items?: PostListItem[] };
        if (!cancelled && Array.isArray(data.items)) {
          setPosts(data.items);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadPosts();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  return (
    <section className="bg-stone-50 py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-800">
              Thư viện Kiến thức &amp; Case Study · Chuyên gia {FOUNDER_PROFILE.name}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Thực chiến vận hành chuỗi bán lẻ Việt Nam
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg border border-stone-200 bg-white p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-slate-600">Đang tải bài viết...</p>
        ) : posts.length === 0 ? (
          <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-600">
            Chưa có bài viết trong chuyên mục này.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <BookOpen className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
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
                  <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                    <a
                      href={`/kien-thuc/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/kien-thuc/${post.slug}`);
                      }}
                      className="hover:text-amber-800 hover:underline underline-offset-4"
                    >
                      {post.title}
                    </a>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
                </div>

                <div className="mt-6 border-t border-stone-200 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/kien-thuc/${post.slug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>Đọc bài phân tích</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
