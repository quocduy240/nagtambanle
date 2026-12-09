import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  MessageSquare,
  NotebookPen,
  Play,
  Shield,
} from 'lucide-react';
import type { CourseSummaryDto } from '../../shared/contracts/index';
import { useAuth } from '../app/AuthContext';
import { useRouter } from '../app/Router';
import { saveResourceOffline } from '../hooks/usePWA';
import { computeCourseProgressSummary } from '../lib/learning-flow';

interface EnrollmentRecord {
  id: string;
  courseId: string;
  status: string;
  expiresAt: string;
  course: CourseSummaryDto & { zaloGroupUrl?: string | null };
}

interface LessonSummary {
  id: string;
  moduleId: string;
  title: string;
  durationSeconds: number;
  resourceR2Key: string | null;
}

interface ModuleSummary {
  id: string;
  title: string;
  lessons: LessonSummary[];
}

interface PlaybackState {
  lesson: LessonSummary;
  playbackUrl: string;
  watermarkText: string;
  resourceDownloadUrl: string | null;
  progress: { completed: boolean; lastPositionSec: number };
}

interface StudentPortalPageProps {
  communityTabContent?: ReactNode;
  onAskQuestionAboutLesson?: (lessonTitle: string, courseId: string) => void;
}

export function StudentPortalPage({
  communityTabContent,
  onAskQuestionAboutLesson,
}: StudentPortalPageProps) {
  const { user, loading: authLoading, authFetch } = useAuth();
  const { navigate } = useRouter();

  const [activeTab, setActiveTab] = useState<'courses' | 'community'>('courses');
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [modules, setModules] = useState<ModuleSummary[]>([]);
  const [playback, setPlayback] = useState<PlaybackState | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => new Set());
  const [lessonNote, setLessonNote] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [loadingPortal, setLoadingPortal] = useState(true);
  const [offlineStatus, setOfflineStatus] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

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

  useEffect(() => {
    if (!user) {
      setLoadingPortal(false);
      return;
    }

    let cancelled = false;
    async function loadEnrollments() {
      setLoadingPortal(true);
      try {
        const res = await authFetch('/api/my-courses');
        if (!res.ok) return;
        const data = (await res.json()) as { items?: EnrollmentRecord[] };
        if (!cancelled && Array.isArray(data.items)) {
          setEnrollments(data.items);
          if (data.items.length > 0) {
            setSelectedCourseId((prev) => prev ?? data.items![0].courseId);
          }
        }
      } finally {
        if (!cancelled) setLoadingPortal(false);
      }
    }
    void loadEnrollments();
    return () => {
      cancelled = true;
    };
  }, [authFetch, user]);

  const activeEnrollment = enrollments.find((e) => e.courseId === selectedCourseId) ?? enrollments[0] ?? null;

  useEffect(() => {
    if (!activeEnrollment) return;
    let cancelled = false;
    async function loadCurriculum() {
      const res = await fetch(`/api/courses/${encodeURIComponent(activeEnrollment!.course.slug)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { modules?: ModuleSummary[] };
      if (!cancelled && Array.isArray(data.modules)) {
        setModules(data.modules);
        const firstLesson = data.modules[0]?.lessons[0];
        if (firstLesson) {
          void openLesson(activeEnrollment!.courseId, firstLesson.id);
        }
      }
    }
    void loadCurriculum();
    return () => {
      cancelled = true;
    };
  }, [activeEnrollment?.courseId]);

  useEffect(() => {
    if (!playback) return;
    try {
      const saved = window.localStorage.getItem(`ntbl_lesson_note_${playback.lesson.id}`) ?? '';
      setLessonNote(saved);
    } catch {
      setLessonNote('');
    }
    setNoteSavedToast(false);
  }, [playback?.lesson.id]);

  const progressSummary = useMemo(
    () => computeCourseProgressSummary(modules, completedLessonIds),
    [modules, completedLessonIds]
  );

  async function openLesson(courseId: string, lessonId: string) {
    setPlaybackError(null);
    setOfflineStatus(null);
    const res = await authFetch(`/api/my-courses/${courseId}/lessons/${lessonId}/playback`);
    const data = (await res.json()) as PlaybackState & { message?: string };
    if (!res.ok) {
      setPlaybackError(data.message ?? 'Không thể phát bài giảng lúc này.');
      return;
    }
    setPlayback(data);
    if (data.progress?.completed) {
      setCompletedLessonIds((prev) => new Set(prev).add(data.lesson.id));
    }
  }

  async function toggleLessonComplete() {
    if (!activeEnrollment || !playback) return;
    const nextCompleted = !playback.progress.completed;
    const res = await authFetch(`/api/my-courses/${activeEnrollment.courseId}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lessonId: playback.lesson.id,
        completed: nextCompleted,
        lastPositionSec: 120,
      }),
    });
    if (res.ok) {
      setPlayback((prev) =>
        prev ? { ...prev, progress: { ...prev.progress, completed: nextCompleted } } : null
      );
      setCompletedLessonIds((prev) => {
        const updated = new Set(prev);
        if (nextCompleted) {
          updated.add(playback.lesson.id);
        } else {
          updated.delete(playback.lesson.id);
        }
        return updated;
      });
    }
  }

  function handleSaveLessonNote() {
    if (!playback) return;
    try {
      window.localStorage.setItem(`ntbl_lesson_note_${playback.lesson.id}`, lessonNote);
      setNoteSavedToast(true);
      setTimeout(() => setNoteSavedToast(false), 2000);
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleAskExpertAboutCurrentLesson() {
    if (!playback || !activeEnrollment) return;
    onAskQuestionAboutLesson?.(playback.lesson.title, activeEnrollment.courseId);
    setActiveTab('community');
  }

  async function handleSaveOffline(url: string) {
    const ok = await saveResourceOffline(url);
    setOfflineStatus(
      ok
        ? 'Đã lưu tài liệu SOP/Checklist vào bộ nhớ ngoại tuyến PWA để mở nhanh tại cửa hàng.'
        : 'Không thể lưu offline trên trình duyệt hiện tại.'
    );
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-sm text-slate-600">Đang kiểm tra phiên đăng nhập học viên...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="bg-stone-50 py-16">
        <div className="mx-auto max-w-lg px-4 text-center sm:px-6">
          <div className="rounded-xl border border-stone-200 bg-white p-8">
            <Shield className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900">
              Cổng Học Viên &amp; Cộng Đồng Kín
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Vui lòng đăng nhập bằng mã OTP 6 số gửi qua Email để xem bài giảng, tải tài liệu SOP offline và hỏi đáp trực tiếp cùng chuyên gia Nguyễn Duy Linh.
            </p>
            <button
              type="button"
              onClick={() => navigate('/dang-nhap')}
              className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-stone-50 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-amber-800">
              Cổng Học Viên PWA · Xin chào {user.fullName}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Không gian học tập &amp; Cộng đồng thực chiến
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('courses')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                activeTab === 'courses'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-stone-100'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Khóa học của tôi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('community')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                activeTab === 'community'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-stone-100'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cộng đồng hỏi đáp</span>
            </button>
          </div>
        </div>

        {activeTab === 'community' ? (
          <div className="mt-6">
            {communityTabContent ?? (
              <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-slate-600">
                Đang tải Cộng đồng hỏi đáp...
              </div>
            )}
          </div>
        ) : loadingPortal ? (
          <p className="mt-8 text-sm text-slate-600">Đang tải khóa học đã kích hoạt...</p>
        ) : enrollments.length === 0 ? (
          <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="font-display text-lg font-bold text-slate-900">
              Tài khoản chưa kích hoạt khóa học nào
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Chọn lộ trình phù hợp với quy mô cửa hàng để mở khóa hệ thống bài giảng và biểu mẫu SOP.
            </p>
            <button
              type="button"
              onClick={() => navigate('/khoa-hoc')}
              className="mt-5 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 cursor-pointer"
            >
              Xem danh sách khóa học
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {enrollments.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {enrollments.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCourseId(item.courseId)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      activeEnrollment?.courseId === item.courseId
                        ? 'border-amber-700 bg-amber-50 text-amber-900'
                        : 'border-stone-200 bg-white text-slate-700'
                    }`}
                  >
                    {item.course.title}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-slate-950 text-white">
                  <div className="flex aspect-video flex-col items-center justify-center p-6 text-center">
                    <Play className="h-12 w-12 text-amber-400" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-bold">
                      {playback?.lesson.title ?? 'Chọn bài giảng để bắt đầu học'}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      Stream bảo mật · {playback?.playbackUrl ?? '/api/courses/stream-preview'}
                    </p>
                  </div>

                  {/* Anti-piracy watermark overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-between px-8 py-6 opacity-20 select-none"
                  >
                    <span className="rotate-[-12deg] font-mono text-xs font-semibold text-white">
                      {playback?.watermarkText ?? `${user.email} · ${user.phone ?? 'NTBL'}`}
                    </span>
                    <span className="rotate-[-12deg] font-mono text-xs font-semibold text-white">
                      {user.email}
                    </span>
                  </div>
                </div>

                {playbackError && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {playbackError}
                  </p>
                )}

                {playback && (
                  <div className="rounded-xl border border-stone-200 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          {playback.lesson.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Thời hạn khóa học đến{' '}
                          <span className="font-mono font-semibold text-slate-800">
                            {new Date(activeEnrollment.expiresAt).toLocaleDateString('vi-VN')}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleLessonComplete}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                            playback.progress.completed
                              ? 'bg-emerald-700 text-white'
                              : 'border border-stone-300 bg-white text-slate-800 hover:bg-stone-100'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {playback.progress.completed ? 'Đã hoàn thành bài học' : 'Đánh dấu đã học xong'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={handleAskExpertAboutCurrentLesson}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-100 cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                          <span>Hỏi Chuyên gia về bài này</span>
                        </button>

                        {activeEnrollment.course.zaloGroupUrl && (
                          <a
                            href={activeEnrollment.course.zaloGroupUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                          >
                            <span>Nhóm Zalo lớp học</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>

                    {playback.resourceDownloadUrl && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
                        <p className="text-xs text-slate-600">
                          Tài liệu thực hành đính kèm (PDF/Excel SOP điểm bán)
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSaveOffline(playback.resourceDownloadUrl!)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-stone-100 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                            <span>Lưu xem offline tại cửa hàng</span>
                          </button>
                          <a
                            href={playback.resourceDownloadUrl}
                            download
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            Tải file
                          </a>
                        </div>
                      </div>
                    )}

                    {offlineStatus && (
                      <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                        {offlineStatus}
                      </p>
                    )}

                    <div className="mt-4 border-t border-stone-200 pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="lesson-action-note"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                        >
                          <NotebookPen className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                          <span>Ghi chú triển khai ngay tại cửa hàng</span>
                        </label>
                        {noteSavedToast && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            Đã lưu ghi chú
                          </span>
                        )}
                      </div>
                      <textarea
                        id="lesson-action-note"
                        rows={3}
                        value={lessonNote}
                        onChange={(e) => setLessonNote(e.target.value)}
                        placeholder="Ghi lại 1 việc cần giao cho Cửa hàng trưởng trong tuần này..."
                        className="mt-2 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
                      />
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={handleSaveLessonNote}
                          className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Lưu ghi chú bài học
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <aside className="space-y-4 lg:col-span-4">
                <div className="rounded-xl border border-stone-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      Tiến độ &amp; Chương trình
                    </h2>
                    <span className="font-mono text-xs font-semibold text-amber-800 tabular-nums">
                      {progressSummary.completedCount}/{progressSummary.totalLessons} bài · {progressSummary.percent}%
                    </span>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className="h-full bg-amber-700 transition-all duration-300"
                      style={{ width: `${progressSummary.percent}%` }}
                    />
                  </div>

                  {progressSummary.nextLesson && playback?.lesson.id !== progressSummary.nextLesson.id && (
                    <button
                      type="button"
                      onClick={() => void openLesson(activeEnrollment.courseId, progressSummary.nextLesson!.id)}
                      className="mt-3 inline-flex w-full items-center justify-between gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="truncate">Tiếp tục: {progressSummary.nextLesson.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                    </button>
                  )}

                  <div className="mt-4 space-y-4">
                    {modules.map((mod) => (
                      <div key={mod.id}>
                        <p className="text-xs font-semibold text-slate-500">{mod.title}</p>
                        <ul className="mt-2 space-y-1.5">
                          {mod.lessons.map((lesson) => {
                            const active = playback?.lesson.id === lesson.id;
                            const isCompleted = completedLessonIds.has(lesson.id);
                            return (
                              <li key={lesson.id}>
                                <button
                                  type="button"
                                  onClick={() => void openLesson(activeEnrollment.courseId, lesson.id)}
                                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-amber-50 font-semibold text-amber-900 border border-amber-300'
                                      : 'bg-stone-50 text-slate-700 hover:bg-stone-100'
                                  }`}
                                >
                                  <div>
                                    <p>{lesson.title}</p>
                                    <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                                      {Math.round(lesson.durationSeconds / 60)} phút
                                    </p>
                                  </div>
                                  {isCompleted && (
                                    <CheckCircle2
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700"
                                      aria-label="Đã hoàn thành"
                                    />
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
