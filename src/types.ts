export type Mode = "cicada" | "classic";

export interface WordEntry {
  word: string;
  pinyin: string;
  syllables: string[];
}

export interface WordBank {
  id: string;
  name: string;
  builtin: boolean;
  entries: WordEntry[];
}

export interface ImportIssue {
  line: number;
  message: string;
  raw: string;
}

export interface ImportResult {
  entries: WordEntry[];
  issues: ImportIssue[];
}

export interface SessionMetrics {
  correctLetters: number;
  completedWords: number;
  errors: number;
}

export interface KeyErrorStat {
  expected: string;
  typed: string;
  count: number;
}

export interface ResultCardStat {
  label: string;
  value: string;
  hint?: string;
}

export interface ResultCardSpec {
  modeLabel: string;
  modeEmoji: string;
  headline: string;
  subline: string;
  stats: ResultCardStat[];
  keyErrors: KeyErrorStat[];
  errorRate: number;
  dateText: string;
  elapsedText: string;
}
