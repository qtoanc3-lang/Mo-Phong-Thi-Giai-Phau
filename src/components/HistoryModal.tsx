import { X } from 'lucide-react';
import type { ExamHistoryEntry } from '../types/exam';
import { POOL_MODE_LABELS, formatTime } from '../utils/examUtils';

interface HistoryModalProps {
  open: boolean;
  history: ExamHistoryEntry[];
  onClose: () => void;
}

export function HistoryModal({ open, history, onClose }: HistoryModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 max-w-2xl w-full max-h-[85vh] flex flex-col gap-4 border border-slate-200 dark:border-slate-800 animate-fade-up">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
              Lịch sử các lần thi CBT
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Lưu tối đa 50 bài thi gần nhất trên trình duyệt
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch sử thi"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-1 flex-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400 dark:text-slate-500">
              Chưa có bài thi nào được ghi nhận. Hãy hoàn thành đề thi đầu tiên!
            </div>
          ) : (
            history.map((h, i) => {
              const dt = new Date(h.date);
              const dateStr = `${dt.toLocaleDateString('vi-VN')} ${dt.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
              })}`;
              const scoreColor =
                h.score10 >= 8
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : h.score10 >= 5
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400';

              return (
                <div
                  key={h.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-sm">
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        Lần thi #{history.length - i}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                        {POOL_MODE_LABELS[h.poolMode] || h.poolMode}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {dateStr} · Đúng {h.correct}/{h.total} · Sai {h.wrong} · Bỏ trống {h.blank} ·{' '}
                      {formatTime(h.timeUsedSec)}
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className={`font-mono text-xl font-bold leading-none ${scoreColor}`}>
                      {Number(h.score10).toFixed(1)}
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                      điểm / 10
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
