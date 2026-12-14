import { Play, RefreshCw, Shuffle } from 'lucide-react';
import { TOPICS } from '../data/questionBank';
import type { ActiveExam, ExamConfig, FeedbackMode, PoolMode, ProgressMap } from '../types/exam';
import { formatTime, getOverallProgressStats, getPoolStatsForTopics } from '../utils/examUtils';

interface SetupViewProps {
  config: ExamConfig;
  progress: ProgressMap;
  savedExam: ActiveExam | null;
  onUpdateConfig: (patch: Partial<ExamConfig>) => void;
  onStartExam: () => void;
  onResumeExam: () => void;
  onDiscardExam: () => void;
}

const QUESTION_PRESETS = [
  { value: 30, label: '30 câu' },
  { value: 50, label: '50 câu' },
  { value: 90, label: '90 (Chuẩn)' },
  { value: 120, label: '120 câu' },
];

const DURATION_PRESETS = [
  { value: 30, label: "30'" },
  { value: 60, label: "60'" },
  { value: 90, label: "90' (Chuẩn)" },
  { value: 0, label: 'Tự do' },
];

export function SetupView({
  config,
  progress,
  savedExam,
  onUpdateConfig,
  onStartExam,
  onResumeExam,
  onDiscardExam,
}: SetupViewProps) {
  const overall = getOverallProgressStats(progress);
  const selectedStats = getPoolStatsForTopics(config.selectedTopics, progress);
  const selectedTopicSet = new Set(config.selectedTopics);

  let available = 0;
  if (config.poolMode === 'new_and_wrong') {
    available =
      selectedStats.newQs.length +
      selectedStats.wrongQs.length +
      (config.autoFillMastered ? selectedStats.masteredQs.length : 0);
  } else if (config.poolMode === 'new_only') {
    available = selectedStats.newQs.length;
  } else if (config.poolMode === 'wrong_only') {
    available = selectedStats.wrongQs.length;
  } else {
    available = selectedStats.all.length;
  }

  const targetCount = Math.max(1, Math.min(500, Number(config.questionCount) || 90));
  const actualCount = Math.min(targetCount, available);
  const durLabel = config.durationMin > 0 ? `${config.durationMin} phút` : 'Không giới hạn giờ';

  const canStart = config.selectedTopics.length > 0 && available > 0;

  const shuffleDesc =
    config.shuffleQuestions && config.shuffleOptions
      ? 'Đảo đề lộn xộn & đảo đáp án A–D'
      : config.shuffleQuestions
        ? 'Đảo thứ tự câu hỏi'
        : config.shuffleOptions
          ? 'Giữ thứ tự câu & đảo đáp án A–D'
          : 'Theo thứ tự gốc';

  const masteredPct = Math.round((overall.totalMastered / overall.total) * 100);
  const newPct = Math.round((overall.totalNew / overall.total) * 100);
  const wrongPct = Math.round((overall.totalWrong / overall.total) * 100);

  const toggleTopic = (idx: number) => {
    const next = new Set(config.selectedTopics);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    onUpdateConfig({ selectedTopics: Array.from(next).sort((a, b) => a - b) });
  };

  const poolOptions: Array<{
    mode: PoolMode;
    title: string;
    count: number;
    desc: string;
    accentClass: string;
  }> = [
    {
      mode: 'new_and_wrong',
      title: 'Câu mới + Câu sai',
      count: selectedStats.newQs.length + selectedStats.wrongQs.length,
      desc: 'Kết hợp câu chưa làm và câu từng sai để tránh lặp lại câu đã nắm vững.',
      accentClass: 'text-teal-700 dark:text-teal-300',
    },
    {
      mode: 'new_only',
      title: 'Chỉ câu mới',
      count: selectedStats.newQs.length,
      desc: 'Chỉ chọn các câu bạn chưa từng gặp trong bất kỳ lần thi nào trước đây.',
      accentClass: 'text-sky-700 dark:text-sky-300',
    },
    {
      mode: 'wrong_only',
      title: 'Chỉ ôn câu sai',
      count: selectedStats.wrongQs.length,
      desc: 'Tập trung sửa toàn bộ các câu đã làm sai hoặc bỏ trống ở những đề trước.',
      accentClass: 'text-rose-700 dark:text-rose-300',
    },
    {
      mode: 'all',
      title: 'Toàn bộ ngân hàng',
      count: selectedStats.all.length,
      desc: 'Bốc ngẫu nhiên từ tất cả câu hỏi thuộc các chuyên đề đã chọn (kể cả câu đã đúng).',
      accentClass: 'text-slate-700 dark:text-slate-300',
    },
  ];

  const feedbackOptions: Array<{
    mode: FeedbackMode;
    title: string;
    desc: string;
  }> = [
    {
      mode: 'after_submit',
      title: 'Biết đúng/sai khi nộp bài',
      desc: 'Chuẩn phòng thi thật, cho phép đổi đáp án tự do đến khi nộp.',
    },
    {
      mode: 'instant',
      title: 'Biết đúng/sai ngay',
      desc: 'Chấm điểm và hiển thị giải thích ngay sau khi chọn từng câu.',
    },
  ];

  return (
    <section className="space-y-6 animate-fade-up">
      {/* Intro heading row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            Mô phỏng thi CBT Giải phẫu học
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Định hướng sinh viên Răng Hàm Mặt · 500 câu hỏi trắc nghiệm · 10 hệ cơ quan
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Tiến độ làm chủ: <strong className="text-slate-900 dark:text-slate-100">{masteredPct}%</strong> ({overall.totalMastered}/{overall.total} câu)
        </div>
      </div>

      {/* Resume unfinished exam banner */}
      {savedExam && savedExam.questions.length > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-50 text-sm sm:text-base">
              Bạn có một bài thi CBT đang làm dở
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              Đã làm {Object.keys(savedExam.answers || {}).length}/{savedExam.questions.length} câu ·{' '}
              {savedExam.totalSeconds > 0
                ? `Còn ${formatTime(savedExam.remainingSeconds)}`
                : 'Không giới hạn giờ'}{' '}
              · Tiếp tục ngay tại câu {savedExam.currentIndex + 1}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResumeExam}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Tiếp tục thi
            </button>
            <button
              type="button"
              onClick={onDiscardExam}
              className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-700 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              Hủy bài
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Summary Row + Overall Progress Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Ngân hàng câu hỏi
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                {overall.total}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">10 hệ cơ quan</span>
            </div>
          </div>

          <div className="lg:border-l lg:border-slate-100 dark:lg:border-slate-800 lg:pl-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Câu mới chưa làm
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400">
                {overall.totalNew}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{newPct}%</span>
            </div>
          </div>

          <div className="lg:border-l lg:border-slate-100 dark:lg:border-slate-800 lg:pl-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Câu đã làm sai
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400">
                {overall.totalWrong}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {overall.totalWrong > 0 ? `${wrongPct}% cần ôn lại` : 'chưa có'}
              </span>
            </div>
          </div>

          <div className="lg:border-l lg:border-slate-100 dark:lg:border-slate-800 lg:pl-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Đã làm đúng
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {overall.totalMastered}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{masteredPct}%</span>
            </div>
          </div>
        </div>

        {/* Segmented Mastery Track */}
        <div
          className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex"
          aria-label="Phân bố tiến độ 500 câu hỏi"
        >
          {overall.totalMastered > 0 && (
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${(overall.totalMastered / overall.total) * 100}%` }}
            />
          )}
          {overall.totalWrong > 0 && (
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${(overall.totalWrong / overall.total) * 100}%` }}
            />
          )}
          {overall.totalNew > 0 && (
            <div
              className="h-full bg-sky-400/50 dark:bg-sky-500/40 transition-all duration-300"
              style={{ width: `${(overall.totalNew / overall.total) * 100}%` }}
            />
          )}
        </div>
      </div>

      {/* Main 2-column configuration grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Pool source + Exam settings */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* 1. Question Source */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-base text-slate-900 dark:text-slate-50">
                1. Nguồn chọn câu hỏi
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tự động lọc theo tiến độ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {poolOptions.map((opt) => {
                const active = config.poolMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => onUpdateConfig({ poolMode: opt.mode })}
                    className={`text-left p-3.5 rounded-lg border transition-colors flex flex-col gap-1.5 cursor-pointer ${
                      active
                        ? 'border-teal-600 dark:border-teal-500 bg-teal-50/60 dark:bg-teal-950/40 ring-1 ring-teal-600/20 dark:ring-teal-400/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {opt.title}
                      </span>
                      <span className={`font-mono text-xs font-bold tabular-nums ${opt.accentClass}`}>
                        {opt.count} câu
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {config.poolMode === 'new_and_wrong' && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <label className="flex items-center gap-2.5 cursor-pointer select-none text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.prioritizeWrong}
                    onChange={(e) => onUpdateConfig({ prioritizeWrong: e.target.checked })}
                    className="w-4 h-4 rounded accent-teal-600 cursor-pointer shrink-0"
                  />
                  <span>
                    Ưu tiên đưa <strong>toàn bộ câu sai</strong> vào đề trước, sau đó lấy thêm câu mới
                  </span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer select-none text-slate-700 dark:text-slate-300 shrink-0">
                  <input
                    type="checkbox"
                    checked={config.autoFillMastered}
                    onChange={(e) => onUpdateConfig({ autoFillMastered: e.target.checked })}
                    className="w-4 h-4 rounded accent-teal-600 cursor-pointer shrink-0"
                  />
                  <span>Bù câu đã đúng nếu thiếu</span>
                </label>
              </div>
            )}
          </div>

          {/* 2. Exam parameters & Shuffle */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-5 flex-1">
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-50">
              2. Thiết lập đề thi &amp; Đảo đề
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Question count */}
              <div className="space-y-2">
                <label
                  htmlFor="inputQuestionCount"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Số lượng câu hỏi (mặc định 90 câu)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUESTION_PRESETS.map((preset) => {
                    const active = Number(config.questionCount) === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => onUpdateConfig({ questionCount: preset.value })}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                          active
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="inputQuestionCount"
                  type="number"
                  min={1}
                  max={500}
                  value={config.questionCount}
                  onChange={(e) =>
                    onUpdateConfig({
                      questionCount: Math.max(1, Math.min(500, Number(e.target.value) || 1)),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <label
                  htmlFor="inputDuration"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Thời gian làm bài (phút · 0 = Tự do)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DURATION_PRESETS.map((preset) => {
                    const active = Number(config.durationMin) === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => onUpdateConfig({ durationMin: preset.value })}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                          active
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="inputDuration"
                  type="number"
                  min={0}
                  max={300}
                  value={config.durationMin}
                  onChange={(e) =>
                    onUpdateConfig({
                      durationMin: Math.max(0, Math.min(300, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* Feedback Mode */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Chế độ xem đúng / sai
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {feedbackOptions.map((fb) => {
                  const active = config.feedbackMode === fb.mode;
                  return (
                    <button
                      key={fb.mode}
                      type="button"
                      onClick={() => onUpdateConfig({ feedbackMode: fb.mode })}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-teal-600 dark:border-teal-500 bg-teal-50/60 dark:bg-teal-950/40 ring-1 ring-teal-600/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                        {fb.title}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {fb.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shuffle Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-start gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <input
                  type="checkbox"
                  checked={config.shuffleQuestions}
                  onChange={(e) => onUpdateConfig({ shuffleQuestions: e.target.checked })}
                  className="w-4 h-4 mt-0.5 rounded accent-teal-600 cursor-pointer shrink-0"
                />
                <div>
                  <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Shuffle className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Đảo đề lộn xộn
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Trộn ngẫu nhiên hoàn toàn thứ tự câu hỏi giữa các chuyên đề.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <input
                  type="checkbox"
                  checked={config.shuffleOptions}
                  onChange={(e) => onUpdateConfig({ shuffleOptions: e.target.checked })}
                  className="w-4 h-4 mt-0.5 rounded accent-teal-600 cursor-pointer shrink-0"
                />
                <div>
                  <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Đảo đáp án A–D
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Xáo trộn vị trí 4 phương án A, B, C, D để tránh học vẹt vị trí.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: 10 Topic Filter & Start CTA */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-bold text-base text-slate-900 dark:text-slate-50">
                3. Chọn chuyên đề (10 hệ)
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ selectedTopics: TOPICS.map((_, i) => i) })}
                  className="text-teal-700 dark:text-teal-400 font-semibold hover:underline cursor-pointer whitespace-nowrap"
                >
                  Chọn tất
                </button>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ selectedTopics: [] })}
                  className="text-slate-500 dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Bỏ chọn
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden flex-1">
              {TOPICS.map((name, idx) => {
                const counts = overall.topicCounts[idx];
                const checked = selectedTopicSet.has(idx);
                return (
                  <label
                    key={name}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 cursor-pointer transition-colors text-xs sm:text-sm ${
                      checked
                        ? 'bg-teal-50/40 dark:bg-teal-950/25'
                        : 'bg-white dark:bg-slate-900 opacity-65 hover:opacity-90'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTopic(idx)}
                        className="w-4 h-4 rounded accent-teal-600 shrink-0 cursor-pointer"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                        {name}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {counts.wrongCount > 0 && (
                        <>
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                            {counts.wrongCount} sai
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{counts.total}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Summary & Start Exam Button */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
                {config.selectedTopics.length === 0 ? (
                  <p className="text-amber-700 dark:text-amber-300 font-medium">
                    Vui lòng chọn ít nhất 1 chuyên đề để tạo đề thi.
                  </p>
                ) : available === 0 ? (
                  <p className="text-amber-700 dark:text-amber-300 font-medium">
                    {config.poolMode === 'wrong_only'
                      ? 'Hiện chưa có câu sai nào trong các chuyên đề đã chọn.'
                      : 'Không còn câu phù hợp với bộ lọc. Hãy bật "Bù câu đã đúng nếu thiếu" hoặc chọn "Toàn bộ ngân hàng".'}
                  </p>
                ) : (
                  <>
                    <div className="tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Nguồn khả dụng:
                      </span>{' '}
                      {available} câu ({selectedStats.newQs.length} mới · {selectedStats.wrongQs.length} sai ·{' '}
                      {selectedStats.masteredQs.length} đã đúng)
                    </div>
                    <div className="tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Đề dự kiến:
                      </span>{' '}
                      {actualCount} câu · {durLabel} ·{' '}
                      {config.feedbackMode === 'instant' ? 'Biết đúng/sai ngay' : 'Biết khi nộp bài'} ·{' '}
                      {shuffleDesc}
                      {actualCount < targetCount && (
                        <span className="text-amber-700 dark:text-amber-300 font-semibold">
                          {' '}
                          (kho lọc còn {available} câu)
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={!canStart}
                onClick={onStartExam}
                className="w-full py-3.5 px-5 rounded-lg bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {!canStart
                    ? config.selectedTopics.length === 0
                      ? 'Chưa chọn chuyên đề'
                      : 'Không đủ câu hỏi'
                    : `Bắt đầu thi ngay (${actualCount} câu · ${durLabel})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
