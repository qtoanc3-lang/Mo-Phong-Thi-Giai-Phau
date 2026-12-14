import type { ToastMessage } from '../types/exam';

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  const toneClasses: Record<ToastMessage['type'], string> = {
    success: 'bg-emerald-700 text-white border-emerald-600',
    error: 'bg-rose-700 text-white border-rose-600',
    warning: 'bg-amber-600 text-white border-amber-500',
    info: 'bg-slate-900 dark:bg-teal-800 text-white border-slate-700 dark:border-teal-700',
  };

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[70] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-medium animate-fade-up ${toneClasses[t.type]}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
