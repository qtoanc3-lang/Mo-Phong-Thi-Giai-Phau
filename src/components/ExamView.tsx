import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  Pause,
  Play,
  Send,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ActiveExam, PaletteFilter } from '../types/exam';
import { OPTION_LETTERS, formatTime } from '../utils/examUtils';

interface ExamViewProps {
  exam: ActiveExam;
  isPaused: boolean;
  showSubmitModal: boolean;
  onSelectOption: (optIdx: number) => void;
  onToggleFlag: () => void;
  onGoToQuestion: (idx: number) => void;
  onPause: () => void;
  onUnpause: () => void;
  onOpenSubmitModal: () => void;
  onCloseSubmitModal: () => void;
  onConfirmSubmit: () => void;
}

export function ExamView({
  exam,
  isPaused,
  showSubmitModal,
  onSelectOption,
  onToggleFlag,
  onGoToQuestion,
  onPause,
  onUnpause,
  onOpenSubmitModal,
  onCloseSubmitModal,
  onConfirmSubmit,
}: ExamViewProps) {
  const [paletteFilter, setPaletteFilter] = useState<PaletteFilter>('all');
  const [showMobilePalette, setShowMobilePalette] = useState(false);

  const idx = exam.currentIndex;
  const item = exam.questions[idx];
  const total = exam.questions.length;
  const answeredCount = Object.keys(exam.answers).length;
  const unansweredCount = total - answeredCount;
  const flagCount = Object.keys(exam.flags).length;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  const isInstant = exam.feedbackMode === 'instant';
  const selectedOpt = exam.answers[idx];
  const hasAnswered = selectedOpt !== undefined;
  const isFlagged = Boolean(exam.flags[idx]);

  const isDangerTimer = exam.totalSeconds > 0 && exam.remainingSeconds <= 300;
  const isWarnTimer = exam.totalSeconds > 0 && exam.remainingSeconds > 300 && exam.remainingSeconds <= 600;

  const timerText =
    exam.totalSeconds === 0
      ? formatTime(exam.elapsedSeconds || 0)
      : formatTime(exam.remainingSeconds);

  const timerStyle = isDangerTimer
    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 timer-danger'
    : isWarnTimer
      ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100';

  const originLabel =
    item.origin === 'wrong'
      ? 'Từng làm sai'
      : item.origin === 'new'
        ? 'Câu mới'
        : 'Ôn lại';

  const originColor =
    item.origin === 'wrong'
      ? 'text-rose-600 dark:text-rose-400'
      : item.origin === 'new'
        ? 'text-sky-600 dark:text-sky-400'
        : 'text-emerald-600 dark:text-emerald-400';

  const renderPaletteButtons = (filterMode: PaletteFilter, closeMobile = false) => {
    const filteredIndices: number[] = [];
    exam.questions.forEach((_, qIdx) => {
      const answered = exam.answers[qIdx] !== undefined;
      const flagged = Boolean(exam.flags[qIdx]);
      if (filterMode === 'unanswered' && answered) return;
      if (filterMode === 'flagged' && !flagged) return;
      filteredIndices.push(qIdx);
    });

    if (filteredIndices.length === 0) {
      return (
        <div className="col-span-6 text-center py-8 text-xs text-slate-400 dark:text-slate-500">
          Không có câu nào trong bộ lọc này.
        </div>
      );
    }

    return filteredIndices.map((qIdx) => {
      const answered = exam.answers[qIdx] !== undefined;
      const flagged = Boolean(exam.flags[qIdx]);
      const isCurrent = qIdx === idx;

      let btnCls =
        'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';

      if (isInstant && answered) {
        const isRight = exam.answers[qIdx] === exam.questions[qIdx].correctIdx;
        btnCls = isRight
          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
          : 'bg-rose-600 text-white hover:bg-rose-700';
      } else if (flagged) {
        btnCls = 'bg-amber-400 text-slate-950 hover:bg-amber-500';
      } else if (answered) {
        btnCls = 'bg-teal-600 text-white hover:bg-teal-700';
      }

      const flagOutline =
        isInstant && answered && flagged ? 'outline outline-2 outline-amber-400' : '';
      const currentRing = isCurrent
        ? 'ring-2 ring-offset-2 ring-teal-500 dark:ring-offset-slate-900'
        : '';

      return (
        <button
          key={qIdx}
          type="button"
          onClick={() => {
            onGoToQuestion(qIdx);
            if (closeMobile) setShowMobilePalette(false);
          }}
          className={`h-9 rounded-lg font-mono font-bold text-xs tabular-nums transition-colors cursor-pointer ${btnCls} ${flagOutline} ${currentRing}`}
        >
          {qIdx + 1}
        </button>
      );
    });
  };

  return (
    <section className="space-y-5 animate-fade-up">
      {/* Exam Control Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 sm:p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div
            className={`px-3.5 py-2 rounded-lg border flex items-center gap-2 font-mono font-bold text-base sm:text-lg tabular-nums ${timerStyle}`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{timerText}</span>
          </div>

          <div className="text-xs sm:text-sm">
            <div className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              Đã làm:{' '}
              <span className="text-teal-700 dark:text-teal-400 font-bold">{answeredCount}</span>/
              {total}
            </div>
            <div className="w-28 sm:w-44 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-teal-600 dark:bg-teal-500 transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMobilePalette(true)}
            className="lg:hidden px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
            Bảng câu
          </button>

          <button
            type="button"
            onClick={onPause}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tạm dừng</span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Nộp bài
          </button>
        </div>
      </div>

      {/* Two-zone Exam Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 space-y-6">
          {/* Clean unboxed metadata header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                Câu {idx + 1} / {total}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{item.topic}</span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className={`font-semibold ${originColor}`}>{originLabel}</span>
              {isInstant && (
                <>
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    Chấm ngay
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleFlag}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isFlagged
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
              <span>{isFlagged ? 'Đã cắm cờ' : 'Đánh dấu (F)'}</span>
            </button>
          </div>

          {/* Question Text */}
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 leading-relaxed">
            {item.q}
          </h2>

          {/* Options A–D */}
          <div className="space-y-3">
            {item.options.map((optText, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              const isCorrectOpt = oIdx === item.correctIdx;

              let cardCls =
                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-400 dark:hover:border-teal-600 hover:bg-slate-50/70 dark:hover:bg-slate-800/50';
              let letterCls =
                'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200';
              let statusText = '';

              if (isInstant && hasAnswered) {
                if (isCorrectOpt) {
                  cardCls =
                    'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40';
                  letterCls = 'bg-emerald-600 text-white';
                  statusText = '✓ Đúng';
                } else if (isSelected) {
                  cardCls = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40';
                  letterCls = 'bg-rose-600 text-white';
                  statusText = '✕ Sai';
                } else {
                  cardCls =
                    'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-60';
                }
              } else if (isSelected) {
                cardCls =
                  'border-teal-600 dark:border-teal-500 bg-teal-50/70 dark:bg-teal-950/40';
                letterCls = 'bg-teal-600 text-white';
              }

              const locked = isInstant && hasAnswered;

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectOption(oIdx)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-colors flex items-start gap-3.5 ${cardCls} ${
                    locked ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm shrink-0 transition-colors ${letterCls}`}
                  >
                    {OPTION_LETTERS[oIdx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 pt-1 leading-snug flex-1">
                    {optText}
                  </span>
                  {statusText && (
                    <span
                      className={`text-xs font-bold pt-1.5 shrink-0 whitespace-nowrap ${
                        isCorrectOpt
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {statusText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Box */}
          {isInstant && hasAnswered && (
            <div
              className={`p-4 rounded-xl border text-xs sm:text-sm space-y-1.5 animate-fade-up ${
                selectedOpt === item.correctIdx
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100'
              }`}
            >
              <div className="font-bold">
                {selectedOpt === item.correctIdx
                  ? '✓ Chính xác!'
                  : `✕ Chưa đúng — Đáp án đúng là ${OPTION_LETTERS[item.correctIdx]}`}
              </div>
              {item.explain && (
                <p className="leading-relaxed opacity-90">
                  <strong>Giải thích:</strong> {item.explain}
                </p>
              )}
            </div>
          )}

          {/* Navigation Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => onGoToQuestion(idx - 1)}
              className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Câu trước
            </button>

            <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-500">
              Phím tắt: 1–4 / A–D chọn · ←/→ chuyển câu · F cắm cờ
            </span>

            <button
              type="button"
              disabled={idx === total - 1}
              onClick={() => onGoToQuestion(idx + 1)}
              className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              Câu tiếp
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Question Palette Sidebar */}
        <aside className="hidden lg:flex lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex-col gap-3.5 sticky top-20">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Danh sách câu hỏi
            </h3>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              {flagCount} cắm cờ
            </span>
          </div>

          {/* Segmented filter tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
            {(
              [
                ['all', 'Tất cả'],
                ['unanswered', 'Chưa làm'],
                ['flagged', 'Cắm cờ'],
              ] as Array<[PaletteFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPaletteFilter(key)}
                className={`py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  paletteFilter === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto pr-1 py-1">
            {renderPaletteButtons(paletteFilter)}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-teal-600 inline-block shrink-0" />
              Đã làm
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block shrink-0" />
              Chưa làm
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-400 inline-block shrink-0" />
              Đã cắm cờ
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded ring-2 ring-teal-500 bg-white dark:bg-slate-900 inline-block shrink-0" />
              Đang xem
            </div>
          </div>
        </aside>
      </div>

      {/* Pause Overlay */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Pause className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Bài thi đang tạm dừng
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Đồng hồ đã dừng lại và nội dung đề thi được ẩn để đảm bảo tính khách quan.
            </p>
            <button
              type="button"
              onClick={onUnpause}
              className="w-full py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Tiếp tục làm bài
            </button>
          </div>
        </div>
      )}

      {/* Mobile Question Palette Modal */}
      {showMobilePalette && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl p-5 w-full max-w-md max-h-[82vh] flex flex-col gap-3.5 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-50">
                Bảng điều hướng câu hỏi
              </h3>
              <button
                type="button"
                onClick={() => setShowMobilePalette(false)}
                aria-label="Đóng bảng câu hỏi"
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2 overflow-y-auto py-1">
              {renderPaletteButtons('all', true)}
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-5">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-slate-50">
                Xác nhận nộp bài thi?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Hệ thống sẽ chấm điểm và tự động cập nhật kho Câu mới / Câu sai.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Tổng số câu</span>
                <strong className="text-slate-900 dark:text-slate-100">{total} câu</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Đã chọn đáp án</span>
                <strong className="text-teal-700 dark:text-teal-400">{answeredCount} câu</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Chưa làm (bỏ trống)</span>
                <strong
                  className={
                    unansweredCount > 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }
                >
                  {unansweredCount} câu
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Đang cắm cờ xem lại</span>
                <strong className="text-amber-600 dark:text-amber-400">{flagCount} câu</strong>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onCloseSubmitModal}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={onConfirmSubmit}
                className="flex-1 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
