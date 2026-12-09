import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  Receipt,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  COACHING_LEAD_STATUSES,
  type CoachingLeadStatus,
} from '../../../shared/constants/company';
import type { CourseSummaryDto, OrderCreatedDto } from '../../../shared/contracts/index';
import { useAuth } from '../../app/AuthContext';
import { useRouter } from '../../app/Router';

type AdminTabId = 'analytics' | 'orders' | 'crm' | 'cms_ai' | 'courses_community';

interface FunnelSummary {
  days: 7 | 30;
  source: string;
  counts: {
    view_course: number;
    generate_qr: number;
    order_paid: number;
    ai_ask: number;
  };
  qrToPaidRatePercent: number;
  totalRevenueVnd: number;
  recentEvents: Array<{
    eventType: string;
    targetSlug: string;
    valueVnd: number;
    timestamp: string;
  }>;
}

interface LeadRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  storeCountRange: string;
  painPoint: string;
  status: CoachingLeadStatus;
  createdAt: string;
}

interface PostRow {
  id: string;
  slug: string;
  title: string;
  status: string;
  categoryName: string;
}

interface ThreadRow {
  id: string;
  title: string;
  authorName: string;
  isPinned: boolean;
  isResolved: boolean;
}

interface RedirectRow {
  id: number;
  sourcePath: string;
  targetPath: string;
  statusCode: number;
}

interface AdminDashboardPageProps {
  courses: CourseSummaryDto[];
  onCoursesChanged: (courses: CourseSummaryDto[]) => void;
}

const LEAD_STATUS_LABELS: Record<CoachingLeadStatus, string> = {
  new: 'Mới tiếp nhận',
  contacted: 'Đã liên hệ',
  scheduled: 'Đã hẹn lịch',
  closed: 'Đã chốt / Đóng',
};

export function AdminDashboardPage({ courses, onCoursesChanged }: AdminDashboardPageProps) {
  const { user, loading: authLoading, authFetch, verifyAdminToken } = useAuth();
  const { navigate } = useRouter();
  const [adminTokenInput, setAdminTokenInput] = useState('');
  const [adminTokenError, setAdminTokenError] = useState<string | null>(null);
  const [verifyingToken, setVerifyingToken] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTabId>('analytics');
  const [daysFilter, setDaysFilter] = useState<7 | 30>(7);
  const [funnel, setFunnel] = useState<FunnelSummary | null>(null);
  const [orders, setOrders] = useState<OrderCreatedDto[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('');
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [threads, setThreads] = useState<ThreadRow[]>([]);

  // CMS & AI Studio state
  const [postTitle, setPostTitle] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postHtml, setPostHtml] = useState('');
  const [postCategory, setPostCategory] = useState('cat-case-study');
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('published');
  const [postCoverKey, setPostCoverKey] = useState('');
  const [postCoverAlt, setPostCoverAlt] = useState('');

  const [ytTitle, setYtTitle] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [ytTranscript, setYtTranscript] = useState('');
  const [ragTitle, setRagTitle] = useState('');
  const [ragSourceType, setRagSourceType] = useState<'book' | 'case_study' | 'youtube'>('case_study');
  const [ragContent, setRagContent] = useState('');
  const [redirectFrom, setRedirectFrom] = useState('');
  const [redirectTo, setRedirectTo] = useState('');

  const [courseEdits, setCourseEdits] = useState<
    Record<string, { priceVnd: number; accessDurationDays: number; zaloGroupUrl: string }>
  >({});

  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const prev = meta.content;
    meta.content = 'noindex, nofollow';
    return () => {
      if (meta) meta.content = prev || 'index, follow';
    };
  }, []);

  const isAuthorizedAdmin = user?.role === 'admin' || user?.role === 'instructor';

  const refreshAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    const [funnelRes, ordersRes, leadsRes, postsRes, redirRes, threadsRes] = await Promise.all([
      authFetch(`/api/admin/analytics/funnel?days=${daysFilter}`),
      authFetch(
        orderStatusFilter ? `/api/admin/orders?status=${orderStatusFilter}` : '/api/admin/orders'
      ),
      authFetch('/api/admin/coaching-leads'),
      authFetch('/api/admin/cms/posts'),
      authFetch('/api/admin/cms/redirects'),
      authFetch('/api/community/threads'),
    ]);

    if (funnelRes.ok) {
      const d = (await funnelRes.json()) as { item?: FunnelSummary };
      if (d.item) setFunnel(d.item);
    }
    if (ordersRes.ok) {
      const d = (await ordersRes.json()) as { items?: OrderCreatedDto[] };
      if (Array.isArray(d.items)) setOrders(d.items);
    }
    if (leadsRes.ok) {
      const d = (await leadsRes.json()) as { items?: LeadRow[] };
      if (Array.isArray(d.items)) setLeads(d.items);
    }
    if (postsRes.ok) {
      const d = (await postsRes.json()) as { items?: PostRow[] };
      if (Array.isArray(d.items)) setPosts(d.items);
    }
    if (redirRes.ok) {
      const d = (await redirRes.json()) as { items?: RedirectRow[] };
      if (Array.isArray(d.items)) setRedirects(d.items);
    }
    if (threadsRes.ok) {
      const d = (await threadsRes.json()) as { items?: ThreadRow[] };
      if (Array.isArray(d.items)) setThreads(d.items);
    }
  }, [authFetch, daysFilter, isAuthorizedAdmin, orderStatusFilter]);

  useEffect(() => {
    void refreshAdminData();
  }, [refreshAdminData]);

  useEffect(() => {
    const map: Record<string, { priceVnd: number; accessDurationDays: number; zaloGroupUrl: string }> =
      {};
    for (const c of courses) {
      map[c.id] = {
        priceVnd: c.priceVnd,
        accessDurationDays: c.accessDurationDays,
        zaloGroupUrl: c.zaloGroupUrl ?? '',
      };
    }
    setCourseEdits(map);
  }, [courses]);

  async function handleManualApprove(orderCode: string) {
    setBannerMessage(null);
    const res = await authFetch(`/api/admin/orders/${orderCode}/approve`, { method: 'POST' });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setBannerMessage(data.message ?? 'Không thể duyệt đơn hàng.');
      return;
    }
    setBannerMessage(`Đã duyệt đơn ${orderCode}, mở khóa học và thông báo OrderRoomDO.`);
    await refreshAdminData();
  }

  async function handleLeadStatusChange(leadId: string, status: CoachingLeadStatus) {
    const res = await authFetch(`/api/admin/coaching-leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBannerMessage('Đã cập nhật trạng thái CRM Coaching.');
      await refreshAdminData();
    }
  }

  async function handleDraftFromTranscript(e: FormEvent) {
    e.preventDefault();
    setBannerMessage(null);
    const res = await authFetch('/api/admin/ai/draft-from-transcript', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoTitle: ytTitle,
        ...(ytUrl.trim() ? { youtubeUrl: ytUrl.trim() } : {}),
        transcript: ytTranscript,
        categoryId: postCategory,
      }),
    });
    const data = (await res.json()) as {
      item?: { title: string; excerpt: string; contentHtml: string };
      message?: string;
    };
    if (!res.ok || !data.item) {
      setBannerMessage(data.message ?? 'Không thể tạo bản nháp từ AI Studio.');
      return;
    }
    setPostTitle(data.item.title);
    setPostExcerpt(data.item.excerpt);
    setPostHtml(data.item.contentHtml);
    setBannerMessage('AI Studio đã sinh bài viết SEO E-E-A-T chuẩn Nguyễn Duy Linh vào trình soạn thảo.');
  }

  async function handleSavePost(e: FormEvent) {
    e.preventDefault();
    const res = await authFetch('/api/admin/cms/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: postTitle,
        excerpt: postExcerpt,
        contentHtml: postHtml,
        categoryId: postCategory,
        status: postStatus,
        ...(postCoverKey ? { coverR2Key: postCoverKey } : {}),
        ...(postCoverAlt ? { coverAlt: postCoverAlt } : {}),
      }),
    });
    if (res.ok) {
      setPostTitle('');
      setPostExcerpt('');
      setPostHtml('');
      setBannerMessage('Đã lưu bài viết và làm mới bộ nhớ đệm KV / Sitemap.');
      await refreshAdminData();
    }
  }

  async function handleUploadCmsImage(file: File | null) {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await authFetch('/api/upload', { method: 'POST', body: formData });
    const data = (await res.json()) as { key?: string; url?: string };
    if (res.ok && data.key) {
      setPostCoverKey(data.key);
      setBannerMessage(`Đã tải ảnh lên R2 Bucket: ${data.url ?? `/api/files/${data.key}`}`);
    }
  }

  async function handleIndexVectorize(e: FormEvent) {
    e.preventDefault();
    const res = await authFetch('/api/admin/ai/index-doc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: ragTitle,
        sourceType: ragSourceType,
        content: ragContent,
      }),
    });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setBannerMessage(data.message ?? 'Không thể nạp tài liệu vào AI Vectorize.');
      return;
    }
    setRagTitle('');
    setRagContent('');
    setBannerMessage('Đã chia chunk và nạp vector kiến thức vào AI Vectorize.');
  }

  async function handleSaveRedirect(e: FormEvent) {
    e.preventDefault();
    const res = await authFetch('/api/admin/cms/redirects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourcePath: redirectFrom,
        targetPath: redirectTo,
        statusCode: 301,
      }),
    });
    if (res.ok) {
      setRedirectFrom('');
      setRedirectTo('');
      setBannerMessage('Đã kích hoạt quy tắc Redirect 301 trên Edge.');
      await refreshAdminData();
    }
  }

  async function handleSaveCourse(courseId: string) {
    const draft = courseEdits[courseId];
    if (!draft) return;
    const res = await authFetch(`/api/admin/courses/${courseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        priceVnd: Number(draft.priceVnd),
        accessDurationDays: Number(draft.accessDurationDays),
        zaloGroupUrl: draft.zaloGroupUrl.trim() || null,
      }),
    });
    if (res.ok) {
      const updated = (await res.json()) as { item?: CourseSummaryDto };
      if (updated.item) {
        onCoursesChanged(courses.map((c) => (c.id === courseId ? updated.item! : c)));
      }
      setBannerMessage('Đã cập nhật học phí, thời hạn & link nhóm Zalo khóa học.');
    }
  }

  async function handleModerateThread(threadId: string, patch: { isPinned?: boolean; isResolved?: boolean }) {
    const res = await authFetch(`/api/admin/community/threads/${threadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await refreshAdminData();
    }
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-sm text-slate-600">Đang xác thực quyền quản trị...</p>
      </section>
    );
  }

  async function handleAdminTokenSubmit(e: FormEvent) {
    e.preventDefault();
    setAdminTokenError(null);
    setVerifyingToken(true);
    const res = await verifyAdminToken(adminTokenInput);
    setVerifyingToken(false);
    if (!res.ok) {
      setAdminTokenError(res.error ?? 'Sai Admin Token');
      return;
    }
    setAdminTokenInput('');
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="bg-stone-50 py-16">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="rounded-xl border border-stone-200 bg-white p-8">
            <div className="text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
              <h1 className="mt-3 font-display text-2xl font-bold text-slate-900">
                Quản trị (Admin)
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Nhập mã <span className="font-mono font-semibold text-slate-800">ADMIN_TOKEN</span> để mở khóa quyền Thêm/Sửa/Xóa và tải ảnh R2, hoặc đăng nhập bằng OTP Quản trị viên.
              </p>
            </div>

            <form onSubmit={handleAdminTokenSubmit} className="mt-6 space-y-3 text-left">
              <label htmlFor="admin-token-input" className="block text-xs font-semibold text-slate-800">
                Mã bảo mật Quản trị (ADMIN_TOKEN)
              </label>
              <input
                id="admin-token-input"
                type="password"
                required
                value={adminTokenInput}
                onChange={(e) => setAdminTokenInput(e.target.value)}
                placeholder="Nhập Admin Token..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
              />
              {adminTokenError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {adminTokenError}
                </p>
              )}
              <button
                type="submit"
                disabled={verifyingToken}
                className="w-full rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
              >
                {verifyingToken ? 'Đang kiểm tra token...' : 'Mở khóa Quản trị (Admin)'}
              </button>
            </form>

            <div className="mt-5 border-t border-stone-200 pt-4 text-center">
              <button
                type="button"
                onClick={() => navigate('/dang-nhap')}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer"
              >
                Hoặc đăng nhập bằng Email OTP Quản trị viên
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const maxFunnelCount = Math.max(
    funnel?.counts.view_course ?? 1,
    funnel?.counts.generate_qr ?? 1,
    funnel?.counts.order_paid ?? 1,
    funnel?.counts.ai_ask ?? 1,
    1
  );

  return (
    <section className="bg-stone-50 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-amber-800">
              Bảng điều khiển Điều hành · {user?.fullName}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Quản trị Nâng Tầm Bán Lẻ v2.0
            </h1>
          </div>

          <nav aria-label="Tabs quản trị" className="flex flex-wrap gap-1.5 rounded-lg border border-stone-200 bg-white p-1">
            {[
              { id: 'analytics', label: 'Analytics Phễu', icon: BarChart3 },
              { id: 'orders', label: 'Đơn hàng VietQR', icon: Receipt },
              { id: 'crm', label: 'CRM Coaching 1-1 / 1-4', icon: Users },
              { id: 'cms_ai', label: 'CMS & AI Studio', icon: Sparkles },
              { id: 'courses_community', label: 'Khóa học & Cộng đồng', icon: BookOpen },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AdminTabId)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {bannerMessage && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
          >
            {bannerMessage}
          </div>
        )}

        {/* TAB 1: ANALYTICS PHỄU */}
        {activeTab === 'analytics' && (
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Nguồn dữ liệu: Cloudflare Workers Analytics Engine ({funnel?.source ?? 'local_buffer'}) — không bị AdBlock chặn.
              </p>
              <div className="flex items-center gap-1.5">
                {([7, 30] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDaysFilter(d)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                      daysFilter === d ? 'bg-amber-700 text-white' : 'border border-stone-200 bg-white text-slate-700'
                    }`}
                  >
                    {d} ngày
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs text-slate-500">Lượt xem khóa học</p>
                <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {funnel?.counts.view_course ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs text-slate-500">Tạo mã VietQR</p>
                <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {funnel?.counts.generate_qr ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs text-slate-500">Thanh toán thành công</p>
                <p className="mt-2 font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                  {funnel?.counts.order_paid ?? 0} ({funnel?.qrToPaidRatePercent ?? 0}%)
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs text-slate-500">Doanh thu đối soát &amp; Hỏi AI</p>
                <p className="mt-2 font-mono text-xl font-bold text-amber-800 tabular-nums">
                  {(funnel?.totalRevenueVnd ?? 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                  {funnel?.counts.ai_ask ?? 0} lượt hỏi Trợ lý AI
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Biểu đồ phễu chuyển đổi Edge
              </h2>
              <div className="mt-4 space-y-3">
                {[
                  { label: 'Xem chi tiết khóa học', val: funnel?.counts.view_course ?? 0 },
                  { label: 'Khởi tạo mã VietQR', val: funnel?.counts.generate_qr ?? 0 },
                  { label: 'Thanh toán kích hoạt', val: funnel?.counts.order_paid ?? 0 },
                  { label: 'Tương tác Trợ lý AI', val: funnel?.counts.ai_ask ?? 0 },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{bar.label}</span>
                      <span className="font-mono font-bold tabular-nums">{bar.val}</span>
                    </div>
                    <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full bg-amber-700"
                        style={{ width: `${Math.max(6, Math.round((bar.val / maxFunnelCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ĐƠN HÀNG VIETQR */}
        {activeTab === 'orders' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Danh sách đơn hàng chuyển khoản VietQR
              </h2>
              <select
                aria-label="Lọc trạng thái đơn hàng"
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="expired">Hết hạn</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-slate-600">
                    <th className="px-4 py-3">Mã đơn</th>
                    <th className="px-4 py-3">Học viên</th>
                    <th className="px-4 py-3">Khóa học</th>
                    <th className="px-4 py-3">Số tiền</th>
                    <th className="px-4 py-3">Hóa đơn VAT</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        Chưa có đơn hàng nào trong danh sách.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">
                          {order.orderCode}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{order.customerName}</p>
                          <p className="text-slate-500">
                            {order.customerEmail} · {order.customerPhone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.courseTitle}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums">
                          {order.amountVnd.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {order.vatInvoice ? (
                            <div>
                              <p className="font-semibold text-slate-800">{order.vatInvoice.companyName}</p>
                              <p className="font-mono text-[11px]">MST: {order.vatInvoice.taxId}</p>
                            </div>
                          ) : (
                            <span>Cá nhân</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {order.paymentStatus === 'paid' ? (
                            <span className="text-emerald-800">Đã thanh toán</span>
                          ) : order.paymentStatus === 'pending' ? (
                            <span className="text-amber-800">Chờ thanh toán</span>
                          ) : (
                            <span className="text-slate-500">{order.paymentStatus}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {order.paymentStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => void handleManualApprove(order.orderCode)}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Duyệt kích hoạt thủ công</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CRM COACHING 1-1 / 1-4 */}
        {activeTab === 'crm' && (
          <div className="mt-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Pipeline hồ sơ tư vấn Coaching 1-1 / 1-4
            </h2>

            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-slate-600">
                    <th className="px-4 py-3">Chủ chuỗi &amp; Thương hiệu</th>
                    <th className="px-4 py-3">Quy mô</th>
                    <th className="px-4 py-3">Bài toán cần tháo gỡ</th>
                    <th className="px-4 py-3">Trạng thái pipeline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {lead.fullName} · {lead.brandName}
                        </p>
                        <p className="text-slate-500">
                          {lead.phone} · {lead.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800">
                        {lead.storeCountRange} điểm
                      </td>
                      <td className="px-4 py-3 max-w-md text-slate-700">{lead.painPoint}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Trạng thái hồ sơ ${lead.brandName}`}
                          value={lead.status}
                          onChange={(e) =>
                            void handleLeadStatusChange(lead.id, e.target.value as CoachingLeadStatus)
                          }
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          {COACHING_LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {LEAD_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: CMS & AI STUDIO */}
        {activeTab === 'cms_ai' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <form
                onSubmit={handleDraftFromTranscript}
                className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Tạo bài SEO từ Transcript YouTube (@NangTamBanLe)</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={ytTitle}
                    onChange={(e) => setYtTitle(e.target.value)}
                    placeholder="Tiêu đề video YouTube"
                    className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="url"
                    value={ytUrl}
                    onChange={(e) => setYtUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={ytTranscript}
                  onChange={(e) => setYtTranscript(e.target.value)}
                  placeholder="Dán nội dung transcript video chia sẻ của chuyên gia Nguyễn Duy Linh (tối thiểu 50 ký tự)..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
                >
                  Sinh bản nháp bài viết SEO E-E-A-T
                </button>
              </form>

              <form
                onSubmit={handleSavePost}
                className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <FileText className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <span>Soạn thảo bài viết E-E-A-T &amp; Tải ảnh R2</span>
                </div>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Tiêu đề bài viết chuẩn SEO"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={postExcerpt}
                  onChange={(e) => setPostExcerpt(e.target.value)}
                  placeholder="Tóm tắt ngắn (Meta description)"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="cat-case-study">Case Study</option>
                    <option value="cat-cx">Trải nghiệm Khách hàng</option>
                    <option value="cat-van-hanh">Vận hành &amp; Hàng hóa</option>
                  </select>
                  <select
                    value={postStatus}
                    onChange={(e) => setPostStatus(e.target.value as 'draft' | 'published')}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="published">Xuất bản ngay</option>
                    <option value="draft">Lưu nháp</option>
                  </select>
                </div>
                <textarea
                  rows={5}
                  required
                  value={postHtml}
                  onChange={(e) => setPostHtml(e.target.value)}
                  placeholder="<p>Nội dung HTML bài viết...</p>"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-xs"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleUploadCmsImage(e.target.files?.[0] ?? null)}
                    className="text-xs text-slate-600"
                  />
                  <input
                    type="text"
                    value={postCoverAlt}
                    onChange={(e) => setPostCoverAlt(e.target.value)}
                    placeholder="Alt ảnh chuẩn SEO (bắt buộc khi có ảnh)"
                    className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Lưu &amp; Xuất bản bài viết
                </button>
              </form>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <form
                onSubmit={handleIndexVectorize}
                className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                  <Database className="h-4 w-4" aria-hidden="true" />
                  <span>Nạp tài liệu vào AI Vectorize (RAG)</span>
                </div>
                <input
                  type="text"
                  required
                  value={ragTitle}
                  onChange={(e) => setRagTitle(e.target.value)}
                  placeholder="Tên tài liệu / Chương sách / Case study"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <select
                  value={ragSourceType}
                  onChange={(e) =>
                    setRagSourceType(e.target.value as 'book' | 'case_study' | 'youtube')
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="case_study">Case Study chuỗi thực chiến</option>
                  <option value="book">Trích đoạn Sách Trải Nghiệm Khách Hàng</option>
                  <option value="youtube">Kiến thức từ YouTube @NangTamBanLe</option>
                </select>
                <textarea
                  rows={4}
                  required
                  value={ragContent}
                  onChange={(e) => setRagContent(e.target.value)}
                  placeholder="Nội dung kiến thức để chunk & tạo embedding (tối thiểu 50 ký tự)..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Nạp vào AI Vectorize
                </button>
              </form>

              <form
                onSubmit={handleSaveRedirect}
                className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
              >
                <p className="text-xs font-semibold text-slate-900">
                  Quản lý Redirect 301 Edge SEO ({redirects.length} quy tắc)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={redirectFrom}
                    onChange={(e) => setRedirectFrom(e.target.value)}
                    placeholder="/duong-dan-cu"
                    className="rounded-lg border border-stone-300 px-3 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={redirectTo}
                    onChange={(e) => setRedirectTo(e.target.value)}
                    placeholder="/khoa-hoc/combo-vip-10-tuan"
                    className="rounded-lg border border-stone-300 px-3 py-1.5 font-mono text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-100 cursor-pointer"
                >
                  Thêm quy tắc 301
                </button>
                <ul className="space-y-1 text-[11px] font-mono text-slate-500">
                  {redirects.map((r) => (
                    <li key={r.id}>
                      {r.sourcePath} → {r.targetPath}
                    </li>
                  ))}
                </ul>
              </form>

              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs font-semibold text-slate-900">Bài viết hiện có ({posts.length})</p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {posts.map((p) => (
                    <li key={p.id} className="flex justify-between gap-2">
                      <span className="truncate">{p.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-amber-800">{p.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: KHÓA HỌC & CỘNG ĐỒNG */}
        {activeTab === 'courses_community' && (
          <div className="mt-6 space-y-8">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Cập nhật học phí, thời hạn &amp; Link nhóm Zalo khóa học
              </h2>
              <div className="mt-4 space-y-3">
                {courses.map((course) => {
                  const edit = courseEdits[course.id] ?? {
                    priceVnd: course.priceVnd,
                    accessDurationDays: course.accessDurationDays,
                    zaloGroupUrl: course.zaloGroupUrl ?? '',
                  };
                  return (
                    <div
                      key={course.id}
                      className="grid grid-cols-1 items-center gap-3 border-t border-stone-200 pt-3 md:grid-cols-12"
                    >
                      <div className="md:col-span-4">
                        <p className="text-xs font-bold text-slate-900">{course.title}</p>
                        <p className="text-[11px] text-slate-500">{course.slug}</p>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-slate-500">Học phí (VNĐ)</label>
                        <input
                          type="number"
                          value={edit.priceVnd}
                          onChange={(e) =>
                            setCourseEdits((prev) => ({
                              ...prev,
                              [course.id]: { ...edit, priceVnd: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-stone-300 px-2 py-1 font-mono text-xs tabular-nums"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-slate-500">Thời hạn (ngày)</label>
                        <input
                          type="number"
                          value={edit.accessDurationDays}
                          onChange={(e) =>
                            setCourseEdits((prev) => ({
                              ...prev,
                              [course.id]: { ...edit, accessDurationDays: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-stone-300 px-2 py-1 font-mono text-xs tabular-nums"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-[10px] text-slate-500">Link Zalo nhóm lớp</label>
                        <input
                          type="url"
                          value={edit.zaloGroupUrl}
                          onChange={(e) =>
                            setCourseEdits((prev) => ({
                              ...prev,
                              [course.id]: { ...edit, zaloGroupUrl: e.target.value },
                            }))
                          }
                          className="w-full rounded border border-stone-300 px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="md:col-span-1">
                        <button
                          type="button"
                          onClick={() => void handleSaveCourse(course.id)}
                          className="w-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Lưu
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Kiểm duyệt Cộng đồng hỏi đáp
              </h2>
              <div className="mt-4 divide-y divide-stone-200">
                {threads.map((thread) => (
                  <div
                    key={thread.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{thread.title}</p>
                      <p className="text-slate-500">Người hỏi: {thread.authorName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleModerateThread(thread.id, { isPinned: !thread.isPinned })
                        }
                        className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                          thread.isPinned
                            ? 'border-amber-700 bg-amber-50 text-amber-900'
                            : 'border-stone-300 bg-white text-slate-700'
                        }`}
                      >
                        {thread.isPinned ? 'Bỏ ghim' : 'Ghim đầu bảng'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleModerateThread(thread.id, { isResolved: !thread.isResolved })
                        }
                        className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                          thread.isResolved
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                            : 'border-stone-300 bg-white text-slate-700'
                        }`}
                      >
                        {thread.isResolved ? 'Đã giải đáp' : 'Đánh dấu đã giải đáp'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
