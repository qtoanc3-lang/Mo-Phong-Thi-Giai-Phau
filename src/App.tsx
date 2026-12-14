import { useCallback, useEffect, useRef, useState } from 'react';
import { DataModal } from './components/DataModal';
import { ExamView } from './components/ExamView';
import { Header } from './components/Header';
import { HistoryModal } from './components/HistoryModal';
import { ResultView } from './components/ResultView';
import { SetupView } from './components/SetupView';
import { ToastContainer } from './components/ToastContainer';
import { QUESTION_BANK, TOPICS } from './data/questionBank';
import type {
  ActiveExam,
  ExamConfig,
  ExamHistoryEntry,
  ExamResult,
  ProgressMap,
  Question,
  ToastMessage,
  TopicStat,
  ViewMode,
} from './types/exam';
import {
  STORAGE_KEYS,
  buildExamQuestions,
  safeGetStorage,
  safeRemoveStorage,
  safeSetStorage,
} from './utils/examUtils';

const DEFAULT_CONFIG: ExamConfig = {
  poolMode: 'new_and_wrong',
  selectedTopics: TOPICS.map((_, idx) => idx),
  questionCount: 90,
  durationMin: 90,
  shuffleQuestions: true,
  shuffleOptions: true,
  feedbackMode: 'after_submit',
  prioritizeWrong: true,
  autoFillMastered: false,
};

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = safeGetStorage<string | null>(STORAGE_KEYS.THEME, null);
    return saved === 'dark';
  });

  const [view, setView] = useState<ViewMode>('setup');
  const [progress, setProgress] = useState<ProgressMap>(() =>
    safeGetStorage<ProgressMap>(STORAGE_KEYS.PROGRESS, {})
  );
  const [history, setHistory] = useState<ExamHistoryEntry[]>(() =>
    safeGetStorage<ExamHistoryEntry[]>(STORAGE_KEYS.HISTORY, [])
  );
  const [savedExam, setSavedExam] = useState<ActiveExam | null>(() =>
    safeGetStorage<ActiveExam | null>(STORAGE_KEYS.ACTIVE_EXAM, null)
  );
  const [config, setConfig] = useState<ExamConfig>(DEFAULT_CONFIG);

  const [activeExam, setActiveExam] = useState<ActiveExam | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [lastResult, setLastResult] = useState<ExamResult | null>(null);

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toastIdRef = useRef(0);
  const activeExamRef = useRef<ActiveExam | null>(null);
  activeExamRef.current = activeExam;

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    safeSetStorage(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  }, [isDark]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateConfig = useCallback((patch: Partial<ExamConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const persistActiveExam = useCallback((exam: ActiveExam) => {
    safeSetStorage(STORAGE_KEYS.ACTIVE_EXAM, exam);
    setSavedExam(exam);
  }, []);

  const handleStartExam = useCallback(
    (
      overrideSourceQuestions: Question[] | null = null,
      customLabel: string | null = null,
      overrideConfig?: ExamConfig
    ) => {
      const effectiveConfig = overrideConfig ?? config;
      const examQuestions = buildExamQuestions(
        effectiveConfig,
        progress,
        overrideSourceQuestions
      );

      if (examQuestions.length === 0) {
        pushToast('Không có câu hỏi nào phù hợp với bộ lọc hiện tại.', 'warning');
        return;
      }

      const durMin = overrideSourceQuestions
        ? Math.max(1, Math.round((examQuestions.length / 90) * 90))
        : Math.max(0, Number(effectiveConfig.durationMin) || 0);
      const totalSec = durMin * 60;

      const newExam: ActiveExam = {
        questions: examQuestions,
        answers: {},
        flags: {},
        currentIndex: 0,
        totalSeconds: totalSec,
        remainingSeconds: totalSec,
        elapsedSeconds: 0,
        startedAt: new Date().toISOString(),
        poolMode: customLabel || effectiveConfig.poolMode,
        feedbackMode: effectiveConfig.feedbackMode,
        topicCount: effectiveConfig.selectedTopics.length,
      };

      setActiveExam(newExam);
      persistActiveExam(newExam);
      setIsPaused(false);
      setShowSubmitModal(false);
      setView('exam');
      scrollToTop();
      pushToast(`Đã tạo đề ${examQuestions.length} câu thành công. Chúc bạn làm bài tốt!`, 'success');
    },
    [config, progress, persistActiveExam, pushToast]
  );

  const handleResumeExam = useCallback(() => {
    const saved = safeGetStorage<ActiveExam | null>(STORAGE_KEYS.ACTIVE_EXAM, null);
    if (!saved || !Array.isArray(saved.questions) || saved.questions.length === 0) {
      pushToast('Không tìm thấy bài thi đang dở.', 'error');
      setSavedExam(null);
      return;
    }
    setActiveExam(saved);
    setIsPaused(false);
    setShowSubmitModal(false);
    setView('exam');
    scrollToTop();
    pushToast('Đã khôi phục bài thi đang làm dở.', 'info');
  }, [pushToast]);

  const handleDiscardExam = useCallback(() => {
    safeRemoveStorage(STORAGE_KEYS.ACTIVE_EXAM);
    setSavedExam(null);
    pushToast('Đã hủy bài thi đang dở.', 'info');
  }, [pushToast]);

  const submitExam = useCallback(
    (examToSubmit: ActiveExam | null = activeExamRef.current) => {
      if (!examToSubmit) return;

      let correct = 0;
      let wrong = 0;
      let blank = 0;
      const nowIso = new Date().toISOString();
      const topicStatsMap: Record<string, TopicStat> = {};
      const wrongIds: number[] = [];

      const nextProgress: ProgressMap = { ...progress };

      examToSubmit.questions.forEach((item, idx) => {
        const userAns = examToSubmit.answers[idx];
        const isCorrect = userAns === item.correctIdx;

        if (userAns === undefined) blank++;
        else if (isCorrect) correct++;
        else wrong++;

        if (!topicStatsMap[item.topic]) {
          topicStatsMap[item.topic] = { topic: item.topic, total: 0, correct: 0 };
        }
        topicStatsMap[item.topic].total++;
        if (isCorrect) topicStatsMap[item.topic].correct++;

        const prev = nextProgress[item.id] || {
          status: 'wrong' as const,
          attempts: 0,
          wrongCount: 0,
          lastSeen: nowIso,
        };
        nextProgress[item.id] = {
          status: isCorrect ? 'correct' : 'wrong',
          attempts: prev.attempts + 1,
          wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
          lastSeen: nowIso,
        };

        if (!isCorrect) wrongIds.push(item.id);
      });

      const total = examToSubmit.questions.length;
      const score10 = total > 0 ? Number(((correct / total) * 10).toFixed(2)) : 0;
      const timeUsedSec =
        examToSubmit.totalSeconds > 0
          ? Math.max(0, examToSubmit.totalSeconds - examToSubmit.remainingSeconds)
          : examToSubmit.elapsedSeconds || 0;

      const historyEntry: ExamHistoryEntry = {
        id: Date.now(),
        date: nowIso,
        score10,
        correct,
        wrong,
        blank,
        total,
        timeUsedSec,
        poolMode: examToSubmit.poolMode,
      };

      const nextHistory = [historyEntry, ...history].slice(0, 50);

      setProgress(nextProgress);
      setHistory(nextHistory);
      safeSetStorage(STORAGE_KEYS.PROGRESS, nextProgress);
      safeSetStorage(STORAGE_KEYS.HISTORY, nextHistory);
      safeRemoveStorage(STORAGE_KEYS.ACTIVE_EXAM);
      setSavedExam(null);

      setLastResult({
        exam: examToSubmit,
        correct,
        wrong,
        blank,
        total,
        score10,
        timeUsedSec,
        topicStats: Object.values(topicStatsMap),
        wrongIds,
      });

      setActiveExam(null);
      setIsPaused(false);
      setShowSubmitModal(false);
      setView('result');
      scrollToTop();
    },
    [progress, history]
  );

  // CBT Timer Loop
  useEffect(() => {
    if (view !== 'exam' || !activeExam || isPaused) return;

    const timerId = window.setInterval(() => {
      setActiveExam((prev) => {
        if (!prev) return null;
        const nextElapsed = (prev.elapsedSeconds || 0) + 1;

        if (prev.totalSeconds > 0) {
          const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
          const updated: ActiveExam = {
            ...prev,
            elapsedSeconds: nextElapsed,
            remainingSeconds: nextRemaining,
          };

          if (nextRemaining === 600) {
            pushToast('Còn 10 phút nữa hết giờ làm bài!', 'warning');
          } else if (nextRemaining === 300) {
            pushToast('Còn 5 phút cuối! Hãy kiểm tra các câu chưa làm.', 'error');
          }

          if (nextRemaining <= 0) {
            window.setTimeout(() => {
              pushToast('Đã hết thời gian làm bài! Hệ thống tự động nộp bài.', 'warning');
              submitExam(updated);
            }, 0);
            return updated;
          }

          if (nextElapsed % 5 === 0) {
            safeSetStorage(STORAGE_KEYS.ACTIVE_EXAM, updated);
          }
          return updated;
        } else {
          const updated: ActiveExam = {
            ...prev,
            elapsedSeconds: nextElapsed,
          };
          if (nextElapsed % 5 === 0) {
            safeSetStorage(STORAGE_KEYS.ACTIVE_EXAM, updated);
          }
          return updated;
        }
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [view, activeExam !== null, isPaused, pushToast, submitExam]);

  // Auto-pause when switching browser tabs during an exam
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && view === 'exam' && activeExamRef.current && !isPaused) {
        safeSetStorage(STORAGE_KEYS.ACTIVE_EXAM, activeExamRef.current);
        setSavedExam(activeExamRef.current);
        setIsPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [view, isPaused]);

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      setActiveExam((prev) => {
        if (!prev) return null;
        const idx = prev.currentIndex;
        if (prev.feedbackMode === 'instant' && prev.answers[idx] !== undefined) {
          return prev;
        }
        const updated: ActiveExam = {
          ...prev,
          answers: { ...prev.answers, [idx]: optIdx },
        };
        persistActiveExam(updated);
        return updated;
      });
    },
    [persistActiveExam]
  );

  const handleToggleFlag = useCallback(() => {
    setActiveExam((prev) => {
      if (!prev) return null;
      const idx = prev.currentIndex;
      const nextFlags = { ...prev.flags };
      if (nextFlags[idx]) delete nextFlags[idx];
      else nextFlags[idx] = true;
      const updated: ActiveExam = { ...prev, flags: nextFlags };
      persistActiveExam(updated);
      return updated;
    });
  }, [persistActiveExam]);

  const handleGoToQuestion = useCallback(
    (nextIdx: number) => {
      setActiveExam((prev) => {
        if (!prev) return null;
        const clamped = Math.max(0, Math.min(prev.questions.length - 1, nextIdx));
        const updated: ActiveExam = { ...prev, currentIndex: clamped };
        persistActiveExam(updated);
        return updated;
      });
    },
    [persistActiveExam]
  );

  // Keyboard shortcuts during exam
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view !== 'exam' || !activeExamRef.current || isPaused || showSubmitModal) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a') handleSelectOption(0);
      else if (key === '2' || key === 'b') handleSelectOption(1);
      else if (key === '3' || key === 'c') handleSelectOption(2);
      else if (key === '4' || key === 'd') handleSelectOption(3);
      else if (e.key === 'ArrowRight') handleGoToQuestion(activeExamRef.current.currentIndex + 1);
      else if (e.key === 'ArrowLeft') handleGoToQuestion(activeExamRef.current.currentIndex - 1);
      else if (key === 'f') handleToggleFlag();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [view, isPaused, showSubmitModal, handleSelectOption, handleGoToQuestion, handleToggleFlag]);

  // Go back to setup (auto-saves ongoing exam if user navigates away from exam room)
  const handleGoSetup = useCallback(() => {
    if (view === 'exam' && activeExamRef.current) {
      persistActiveExam(activeExamRef.current);
      setActiveExam(null);
      setIsPaused(false);
      setShowSubmitModal(false);
      pushToast('Đã lưu tạm bài thi đang làm dở.', 'info');
    }
    setView('setup');
    scrollToTop();
  }, [view, persistActiveExam, pushToast]);

  // Export & Import JSON Backup
  const handleExportJson = useCallback(() => {
    const payload = {
      app: 'GiaiPhauProCBT',
      exportedAt: new Date().toISOString(),
      progress,
      history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `giai_phau_pro_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast('Đã tải tệp sao lưu JSON thành công.', 'success');
  }, [progress, history, pushToast]);

  const handleImportJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed.progress !== 'object' || parsed.progress === null) {
            throw new Error('Invalid format');
          }
          const nextProgress = parsed.progress as ProgressMap;
          const nextHistory = Array.isArray(parsed.history)
            ? (parsed.history as ExamHistoryEntry[])
            : [];
          setProgress(nextProgress);
          setHistory(nextHistory);
          safeSetStorage(STORAGE_KEYS.PROGRESS, nextProgress);
          safeSetStorage(STORAGE_KEYS.HISTORY, nextHistory);
          setShowDataModal(false);
          pushToast('Đã khôi phục dữ liệu ôn thi thành công!', 'success');
        } catch {
          pushToast('Tệp JSON không đúng định dạng sao lưu của ứng dụng.', 'error');
        }
      };
      reader.readAsText(file);
    },
    [pushToast]
  );

  const handleResetProgress = useCallback(() => {
    setProgress({});
    setHistory([]);
    setSavedExam(null);
    setActiveExam(null);
    setLastResult(null);
    safeRemoveStorage(STORAGE_KEYS.PROGRESS);
    safeRemoveStorage(STORAGE_KEYS.HISTORY);
    safeRemoveStorage(STORAGE_KEYS.ACTIVE_EXAM);
    setShowDataModal(false);
    setView('setup');
    pushToast('Đã đặt lại toàn bộ tiến độ về 500 câu mới.', 'info');
  }, [pushToast]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <ToastContainer toasts={toasts} />

      <Header
        view={view}
        isDark={isDark}
        historyCount={history.length}
        onGoSetup={handleGoSetup}
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenData={() => setShowDataModal(true)}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {view === 'setup' && (
          <SetupView
            config={config}
            progress={progress}
            savedExam={savedExam}
            onUpdateConfig={handleUpdateConfig}
            onStartExam={() => handleStartExam()}
            onResumeExam={handleResumeExam}
            onDiscardExam={handleDiscardExam}
          />
        )}

        {view === 'exam' && activeExam && (
          <ExamView
            exam={activeExam}
            isPaused={isPaused}
            showSubmitModal={showSubmitModal}
            onSelectOption={handleSelectOption}
            onToggleFlag={handleToggleFlag}
            onGoToQuestion={handleGoToQuestion}
            onPause={() => {
              persistActiveExam(activeExam);
              setIsPaused(true);
            }}
            onUnpause={() => setIsPaused(false)}
            onOpenSubmitModal={() => setShowSubmitModal(true)}
            onCloseSubmitModal={() => setShowSubmitModal(false)}
            onConfirmSubmit={() => submitExam(activeExam)}
          />
        )}

        {view === 'result' && lastResult && (
          <ResultView
            result={lastResult}
            onRetryWrong={() => {
              if (!lastResult.wrongIds.length) return;
              const wrongSet = new Set(lastResult.wrongIds);
              const wrongSource = QUESTION_BANK.filter((q) => wrongSet.has(q.id));
              handleStartExam(wrongSource, 'retry_wrong');
            }}
            onStartNewWrongExam={() => {
              const nextCfg: ExamConfig = { ...config, poolMode: 'new_and_wrong' };
              setConfig(nextCfg);
              handleStartExam(null, null, nextCfg);
            }}
            onBackToSetup={() => {
              setView('setup');
              scrollToTop();
            }}
          />
        )}
      </main>

      <footer className="py-5 px-4 text-center text-xs text-slate-400 dark:text-slate-500 border-t border-slate-200/80 dark:border-slate-800/80">
        Giải Phẫu Pro CBT · Ngân hàng 500 câu hỏi Giải phẫu học Răng Hàm Mặt · Tác giả: Quốc Toản
      </footer>

      <HistoryModal
        open={showHistoryModal}
        history={history}
        onClose={() => setShowHistoryModal(false)}
      />

      <DataModal
        open={showDataModal}
        onClose={() => setShowDataModal(false)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
