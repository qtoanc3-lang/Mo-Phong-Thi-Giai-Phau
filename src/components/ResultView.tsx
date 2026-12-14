import { RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ExamResult, ReviewFilter } from '../types/exam';
import { OPTION_LETTERS, formatTime } from '../utils/examUtils';

interface ResultViewProps {
  result: ExamResult;
  onRetryWrong: () => void;
  onStartNewWrongExam: () => void;
  onBackToSetup: () => void;
}

export function ResultView({
  result,
  onRetryWrong,
  onStartNewWrongExam,
  onBackToSetup,
}: ResultViewProps) {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const accuracyPct =
    result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

  let headline = 'Cần ôn tập thêm ở các chuyên đề yếu';
  if (result.score10 >= 8.5) headline = 'Xuất sắc! Nắm rất vững kiến thức giải phẫu.';
  else if (result.score10 >= 7) headline = 'Kết quả tốt! Tiếp tục rà soát các câu sai nhé.';
  else if (result.score10 >= 5) headline = 'Đạt mức trung bình. Nên làm lại các câu sai ngay.';

  const sortedTopics = result.topicStats
    .slice()
    .sort((a, b) => a.correct / a.total - b.correct / b.total);

  const filteredQuestions = result.exam.questions
    .map((item, idx) => ({ item, idx }))
    .filter(({ item, idx }) => {
      const userAns = result.exam.answers[idx];
      const isCorrect = userAns === item.correctIdx;
      const isFlagged = Boolean(result.exam.flags[idx]);
      if (reviewFilter === 'wrong' && isCorrect) return false;
      if (reviewFilter === 'correct' && !isCorrect) return false;
      if (reviewFilter === 'flagged' && !isFlagged) return false;
      return true;
    });

  return (
    <section className="space-y-6 animate-fade-up">
      {/* Score Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-teal-600 text-white flex flex-col items-center justify-center shrink-0 tabular-nums">
              <span className="font-mono text-2xl sm:text-3xl font-bold leading-none">
                {result.score10.toFixed(1)}
              </span>
              <span className="text-[11px] font-medium opacity-90 mt-1">điểm / 10</span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                {headline}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                Tỉ lệ chính xác {accuracyPct}% ({result.correct}/{result.total} câu) · Đã cập nhật kho Câu mới &amp; Câu sai
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold pt-1 tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-400">
                  ✓ Đúng: {result.correct}
                </span>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span className="text-rose-700 dark:text-rose-400">
                  ✕ Sai: {result.wrong}
                </span>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  Bỏ trống: {result.blank}
                </span>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  Thời gian: {formatTime(result.timeUsedSec)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {result.wrongIds.length > 0 && (
              <button
                type="button"
                onClick={onRetryWrong}
                className="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Làm lại {result.wrongIds.length} câu sai đề này
              </button>
            )}
            <button
              type="button"
              onClick={onStartNewWrongExam}
              className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Đề mới (Mới + Sai)
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              Trang tạo đề
            </button>
          </div>
        </div>
      </div>

      {/* Topic Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-50">
            Phân tích kết quả theo chuyên đề
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Xếp từ yếu nhất đến vững nhất
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {sortedTopics.map((t) => {
            const tp = Math.round((t.correct / t.total) * 100);
            const barColor =
              tp >= 80 ? 'bg-emerald-500' : tp >= 50 ? 'bg-amber-500' : 'bg-rose-500';
            const textColor =
              tp >= 80
                ? 'text-emerald-700 dark:text-emerald-400'
                : tp >= 50
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-rose-700 dark:text-rose-400';

            return (
              <div
                key={t.topic}
                className="p-3.5 rounded-lg bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                  <span className="text-slate-800 dark:text-slate-100">{t.topic}</span>
                  <span className={`font-mono tabular-nums ${textColor}`}>
                    {t.correct}/{t.total} ({tp}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${barColor} rounded-full`} style={{ width: `${tp}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Answer Review */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-50">
            Chi tiết đáp án &amp; Giải thích
          </h3>

          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
            {(
              [
                ['all', 'Tất cả'],
                ['wrong', 'Sai / Bỏ trống'],
                ['correct', 'Câu đúng'],
                ['flagged', 'Đã cắm cờ'],
              ] as Array<[ReviewFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setReviewFilter(key)}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  reviewFilter === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-400 dark:text-slate-500">
            Không có câu hỏi nào thuộc bộ lọc này.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredQuestions.map(({ item, idx }) => {
              const userAns = result.exam.answers[idx];
              const isCorrect = userAns === item.correctIdx;
              const isFlagged = Boolean(result.exam.flags[idx]);

              const statusLabel = isCorrect
                ? '✓ Đúng'
                : userAns === undefined
                  ? '— Bỏ trống'
                  : '✕ Sai';
              const statusColor = isCorrect
                ? 'text-emerald-700 dark:text-emerald-400'
                : userAns === undefined
                  ? 'text-slate-500 dark:text-slate-400'
                  : 'text-rose-700 dark:text-rose-400';

              return (
                <div key={`${item.id}-${idx}`} className="py-5 first:pt-1 last:pb-1 space-y-3">
                  {/* Unboxed question metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                        Câu {idx + 1}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        {item.topic}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span className={`font-bold ${statusColor}`}>{statusLabel}</span>
                      {isFlagged && (
                        <>
                          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            ⚑ Cắm cờ
                          </span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                      Mã gốc #{item.id}
                    </span>
                  </div>

                  <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 leading-relaxed">
                    {item.q}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.options.map((optText, oIdx) => {
                      const isCorrectOption = oIdx === item.correctIdx;
                      const isWrongChosen = oIdx === userAns && !isCorrect;

                      let optCls =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-slate-700 dark:text-slate-300';
                      if (isCorrectOption) {
                        optCls =
                          'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100 font-semibold';
                      } else if (isWrongChosen) {
                        optCls =
                          'border-rose-400 bg-rose-50/80 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100';
                      }

                      return (
                        <div
                          key={oIdx}
                          className={`px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center gap-2 ${optCls}`}
                        >
                          <span className="font-mono font-bold shrink-0">
                            {OPTION_LETTERS[oIdx]}.
                          </span>
                          <span className="flex-1">{optText}</span>
                          {isCorrectOption && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                              ✓
                            </span>
                          )}
                          {isWrongChosen && (
                            <span className="text-rose-600 dark:text-rose-400 font-bold shrink-0">
                              ✕
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {item.explain && (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-teal-700 dark:text-teal-400">Giải thích:</strong>{' '}
                      {item.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
