import { QUESTION_BANK, TOPICS } from '../data/questionBank';
import type {
  ExamConfig,
  ExamQuestion,
  ProgressMap,
  Question,
  QuestionOrigin,
} from '../types/exam';

export const STORAGE_KEYS = {
  PROGRESS: 'anatomy_pro_progress_v1',
  ACTIVE_EXAM: 'anatomy_pro_active_exam_v1',
  HISTORY: 'anatomy_pro_history_v1',
  THEME: 'anatomy_pro_theme_v1',
} as const;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const POOL_MODE_LABELS: Record<string, string> = {
  new_and_wrong: 'Câu mới + Câu sai',
  new_only: 'Chỉ câu mới',
  wrong_only: 'Chỉ ôn câu sai',
  all: 'Toàn bộ ngân hàng',
  retry_wrong: 'Làm lại câu sai',
};

export function safeGetStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeSetStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function safeRemoveStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function getQuestionStatus(id: number, progress: ProgressMap): QuestionOrigin {
  const rec = progress[id];
  if (!rec) return 'new';
  return rec.status === 'correct' ? 'correct' : 'wrong';
}

export interface PoolBuckets {
  all: Question[];
  newQs: Question[];
  wrongQs: Question[];
  masteredQs: Question[];
}

export function getPoolStatsForTopics(
  selectedTopics: number[],
  progress: ProgressMap
): PoolBuckets {
  const topicSet = new Set(selectedTopics);
  const all = QUESTION_BANK.filter((q) => topicSet.has(q.topicIdx));
  const newQs: Question[] = [];
  const wrongQs: Question[] = [];
  const masteredQs: Question[] = [];

  for (const q of all) {
    const st = getQuestionStatus(q.id, progress);
    if (st === 'new') newQs.push(q);
    else if (st === 'wrong') wrongQs.push(q);
    else masteredQs.push(q);
  }

  return { all, newQs, wrongQs, masteredQs };
}

export function getOverallProgressStats(progress: ProgressMap) {
  let totalNew = 0;
  let totalWrong = 0;
  let totalMastered = 0;

  const topicCounts = TOPICS.map(() => ({ total: 0, newCount: 0, wrongCount: 0, masteredCount: 0 }));

  for (const q of QUESTION_BANK) {
    const st = getQuestionStatus(q.id, progress);
    topicCounts[q.topicIdx].total++;
    if (st === 'new') {
      totalNew++;
      topicCounts[q.topicIdx].newCount++;
    } else if (st === 'wrong') {
      totalWrong++;
      topicCounts[q.topicIdx].wrongCount++;
    } else {
      totalMastered++;
      topicCounts[q.topicIdx].masteredCount++;
    }
  }

  return {
    total: QUESTION_BANK.length,
    totalNew,
    totalWrong,
    totalMastered,
    topicCounts,
  };
}

export function buildExamQuestions(
  config: ExamConfig,
  progress: ProgressMap,
  overrideSourceQuestions: Question[] | null = null
): ExamQuestion[] {
  let chosen: Question[] = [];

  if (overrideSourceQuestions) {
    chosen = overrideSourceQuestions.slice();
  } else {
    const { all, newQs, wrongQs, masteredQs } = getPoolStatsForTopics(
      config.selectedTopics,
      progress
    );
    const target = Math.max(1, Math.min(500, Number(config.questionCount) || 90));

    if (config.poolMode === 'new_and_wrong') {
      if (config.prioritizeWrong) {
        const wPool = config.shuffleQuestions ? shuffleArray(wrongQs) : wrongQs.slice();
        const nPool = config.shuffleQuestions ? shuffleArray(newQs) : newQs.slice();
        chosen = wPool.concat(nPool).slice(0, target);
      } else {
        const combined = wrongQs.concat(newQs);
        chosen = (config.shuffleQuestions ? shuffleArray(combined) : combined).slice(0, target);
      }
      if (chosen.length < target && config.autoFillMastered && masteredQs.length > 0) {
        const extra = (config.shuffleQuestions ? shuffleArray(masteredQs) : masteredQs).slice(
          0,
          target - chosen.length
        );
        chosen = chosen.concat(extra);
      }
    } else if (config.poolMode === 'new_only') {
      chosen = (config.shuffleQuestions ? shuffleArray(newQs) : newQs).slice(0, target);
    } else if (config.poolMode === 'wrong_only') {
      chosen = (config.shuffleQuestions ? shuffleArray(wrongQs) : wrongQs).slice(0, target);
    } else {
      chosen = (config.shuffleQuestions ? shuffleArray(all) : all).slice(0, target);
    }
  }

  if (config.shuffleQuestions) {
    chosen = shuffleArray(chosen);
  }

  return chosen.map((q) => {
    const origin = getQuestionStatus(q.id, progress);
    const indexedOpts = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answer,
    }));
    const finalOpts = config.shuffleOptions ? shuffleArray(indexedOpts) : indexedOpts;
    const correctIdx = finalOpts.findIndex((o) => o.isCorrect);

    return {
      id: q.id,
      topicIdx: q.topicIdx,
      topic: q.topic,
      q: q.q,
      options: finalOpts.map((o) => o.text),
      correctIdx,
      explain: q.explain,
      origin,
    };
  });
}
