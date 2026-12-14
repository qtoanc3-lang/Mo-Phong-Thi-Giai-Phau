export type QuestionOrigin = 'new' | 'wrong' | 'correct';

export type PoolMode = 'new_and_wrong' | 'new_only' | 'wrong_only' | 'all';

export type FeedbackMode = 'after_submit' | 'instant';

export type ViewMode = 'setup' | 'exam' | 'result';

export type PaletteFilter = 'all' | 'unanswered' | 'flagged';

export type ReviewFilter = 'all' | 'wrong' | 'correct' | 'flagged';

export interface Question {
  id: number;
  topicIdx: number;
  topic: string;
  q: string;
  options: [string, string, string, string];
  answer: number;
  explain: string;
}

export interface ExamQuestion {
  id: number;
  topicIdx: number;
  topic: string;
  q: string;
  options: string[];
  correctIdx: number;
  explain: string;
  origin: QuestionOrigin;
}

export interface QuestionProgress {
  status: 'correct' | 'wrong';
  attempts: number;
  wrongCount: number;
  lastSeen: string;
}

export type ProgressMap = Record<number, QuestionProgress>;

export interface ExamConfig {
  poolMode: PoolMode;
  selectedTopics: number[];
  questionCount: number;
  durationMin: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  feedbackMode: FeedbackMode;
  prioritizeWrong: boolean;
  autoFillMastered: boolean;
}

export interface ActiveExam {
  questions: ExamQuestion[];
  answers: Record<number, number>;
  flags: Record<number, boolean>;
  currentIndex: number;
  totalSeconds: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  startedAt: string;
  poolMode: string;
  feedbackMode: FeedbackMode;
  topicCount: number;
}

export interface ExamHistoryEntry {
  id: number;
  date: string;
  score10: number;
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  timeUsedSec: number;
  poolMode: string;
}

export interface TopicStat {
  topic: string;
  total: number;
  correct: number;
}

export interface ExamResult {
  exam: ActiveExam;
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  score10: number;
  timeUsedSec: number;
  topicStats: TopicStat[];
  wrongIds: number[];
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}
