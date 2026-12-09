import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Bot, Send, X } from 'lucide-react';
import { STORE_COUNT_RANGES, type StoreCountRange } from '../../../shared/constants/company';
import type { CourseSummaryDto } from '../../../shared/contracts/index';

export interface ExternalAiAskRequest {
  id: number;
  prompt: string;
  storeCountRange: StoreCountRange;
}

interface RetailAdvisorWidgetProps {
  courses: CourseSummaryDto[];
  onSelectCourseForCheckout: (course: CourseSummaryDto) => void;
  externalAskRequest?: ExternalAiAskRequest | null;
}

interface AdvisorResult {
  answer: string;
  recommendedCourseSlug: string;
  recommendedCourseTitle: string;
  citations: Array<{ title: string; sourceType: string; excerpt: string }>;
}

const SAMPLE_QUESTIONS = [
  'Chuỗi 4 cửa hàng đang rối công ca và thất thoát tồn kho thì nên học lộ trình nào?',
  'Làm sao thiết kế lương 3P và giảm tỷ lệ nghỉ việc của cửa hàng trưởng?',
];

export function RetailAdvisorWidget({
  courses,
  onSelectCourseForCheckout,
  externalAskRequest,
}: RetailAdvisorWidgetProps) {
  const [open, setOpen] = useState(false);
  const [storeCountRange, setStoreCountRange] = useState<StoreCountRange>('3-5');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResult | null>(null);

  async function submitQuestion(text: string, rangeOverride?: StoreCountRange) {
    if (text.trim().length < 5) {
      setError('Vui lòng mô tả bài toán vận hành cụ thể hơn (tối thiểu 5 ký tự).');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: text.trim(),
          storeCountRange: rangeOverride ?? storeCountRange,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        item?: AdvisorResult;
        message?: string;
      };
      if (!response.ok || !data.item) {
        setError(data.message ?? 'Trợ lý AI hiện đang quá tải hoặc chưa được cấu hình khóa API.');
        return;
      }
      setResult(data.item);
    } catch {
      setError('Không thể kết nối tới Trợ lý Bán Lẻ AI. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!externalAskRequest) return;
    setOpen(true);
    setStoreCountRange(externalAskRequest.storeCountRange);
    setQuestion(externalAskRequest.prompt);
    void submitQuestion(externalAskRequest.prompt, externalAskRequest.storeCountRange);
  }, [externalAskRequest?.id]);

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submitQuestion(question);
  }

  const matchedCourse = result
    ? courses.find((c) => c.slug === result.recommendedCourseSlug) ?? courses[0]
    : null;

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-slate-800 sm:px-4 sm:py-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          <Bot className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span className="sm:hidden">Trợ lý AI</span>
          <span className="hidden sm:inline">Hỏi Trợ lý Bán Lẻ AI</span>
        </button>
      ) : (
        <section
          aria-label="Trợ lý Bán Lẻ AI"
          className="flex max-h-[82vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-stone-200 bg-slate-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-bold">Trợ lý Bán Lẻ AI</p>
                <p className="text-[11px] text-stone-300">Tư vấn theo giáo trình Nguyễn Duy Linh</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Thu gọn Trợ lý AI"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-stone-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-700">Quy mô chuỗi hiện tại của bạn</p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {STORE_COUNT_RANGES.map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setStoreCountRange(range)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      storeCountRange === range
                        ? 'border-amber-700 bg-amber-50 text-amber-900'
                        : 'border-stone-200 bg-white text-slate-600 hover:bg-stone-50'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            {!result && !loading && (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Gợi ý câu hỏi nhanh:</p>
                {SAMPLE_QUESTIONS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setQuestion(sample);
                      void submitQuestion(sample);
                    }}
                    className="block w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs text-slate-700 hover:border-amber-700/50 hover:bg-white cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <p className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-3 text-xs text-slate-600">
                Đang đối chiếu khung 3 trụ cột và tài liệu nghiên cứu...
              </p>
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </p>
            )}

            {result && (
              <div className="space-y-3">
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 text-xs leading-relaxed text-slate-800 whitespace-pre-line">
                  {result.answer}
                </div>

                {matchedCourse && (
                  <div className="rounded-lg border border-amber-700/40 bg-amber-50/50 p-3.5">
                    <p className="text-[11px] font-semibold text-amber-900">Lộ trình đề xuất</p>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900">
                      {result.recommendedCourseTitle || matchedCourse.title}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-amber-200 pt-2.5">
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {matchedCourse.priceVnd.toLocaleString('vi-VN')}đ
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onSelectCourseForCheckout(matchedCourse);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
                      >
                        <span>Mở Checkout VietQR</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {result.citations.length > 0 && (
                  <div className="text-[11px] text-slate-500">
                    <p className="font-semibold text-slate-700">Tài liệu tham chiếu:</p>
                    <ul className="mt-1 space-y-1">
                      {result.citations.map((src, i) => (
                        <li key={`${src.title}-${i}`}>· {src.title}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="border-t border-stone-200 bg-stone-50 p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Nhập vấn đề của chuỗi..."
                className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-amber-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Gửi câu hỏi tới Trợ lý AI"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
