import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { useState } from 'react';

interface DataModalProps {
  open: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetProgress: () => void;
}

export function DataModal({
  open,
  onClose,
  onExportJson,
  onImportJson,
  onResetProgress,
}: DataModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-5 animate-fade-up">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
            Quản lý dữ liệu ôn thi
          </h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng quản lý dữ liệu"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Tiến độ Câu mới / Câu sai và lịch sử thi được lưu tự động trên trình duyệt. Bạn có thể
          tải bản sao lưu JSON để chuyển sang thiết bị khác hoặc đặt lại tiến độ từ đầu.
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="w-full py-2.5 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Tải bản sao lưu (.json)
          </button>

          <label className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            Khôi phục từ tệp (.json)
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJson(file);
                  e.target.value = '';
                }
              }}
            />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="w-full py-2.5 px-4 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại toàn bộ tiến độ về 500 câu mới
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-3">
              <p className="text-xs font-semibold text-rose-800 dark:text-rose-200 leading-relaxed">
                Xác nhận xóa toàn bộ lịch sử thi, bài thi đang dở và danh sách câu đã làm?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="flex-1 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onResetProgress();
                  }}
                  className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Xóa toàn bộ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
