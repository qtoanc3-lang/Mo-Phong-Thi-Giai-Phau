import { BookOpen, Moon, Sun } from 'lucide-react';
import type { ViewMode } from '../types/exam';

interface HeaderProps {
  view: ViewMode;
  isDark: boolean;
  historyCount: number;
  onGoSetup: () => void;
  onOpenHistory: () => void;
  onOpenData: () => void;
  onToggleTheme: () => void;
}

export function Header({
  view,
  isDark,
  historyCount,
  onGoSetup,
  onOpenHistory,
  onOpenData,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoSetup}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg py-1"
        >
          <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" strokeWidth={2.2} />
          </span>
          <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
            Giải Phẫu Pro
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-semibold"
        >
          <button
            type="button"
            onClick={onGoSetup}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              view === 'setup'
                ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Tạo đề thi
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer tabular-nums"
          >
            Lịch sử{historyCount > 0 ? ` (${historyCount})` : ''}
          </button>
          <button
            type="button"
            onClick={onOpenData}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Dữ liệu
          </button>
        </nav>

        {/* Zone 3: Single primary theme action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">Tối</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
