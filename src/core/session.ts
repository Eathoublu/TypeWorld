import type { KeyErrorStat, Mode, SessionMetrics, WordEntry } from "../types";
import { clearError, createTypingState, typeLetter, type TypingState } from "./typing";

export const CICADA_DURATION_MS = 110_000;
export const CICADA_DURATION_OPTIONS = [60_000, 110_000, 120_000, 180_000, 300_000] as const;
export const CLASSIC_ERROR_LIMIT = 3;
export const WORD_ERROR_WEIGHT_BOOST = 2;
export const KEY_ERROR_TOP_LIMIT = 5;

export interface SessionConfig {
  mode: Mode;
  durationMs: number;
  errorLimit: number;
  shuffle: boolean;
}

export type FinishReason = "time" | "errors";

export interface SessionState {
  status: "running" | "finished";
  mode: Mode;
  config: SessionConfig;
  queue: WordEntry[];
  queueIndex: number;
  wordWeights: number[];
  typing: TypingState;
  metrics: SessionMetrics;
  keyErrors: KeyErrorStat[];
  random: () => number;
  startedAt: number;
  endedAt: number | null;
  finishReason: FinishReason | null;
}

export interface StartOptions {
  durationMs?: number;
  errorLimit?: number;
  shuffle?: boolean;
  random?: () => number;
}

function shuffleEntries(entries: WordEntry[], random: () => number): WordEntry[] {
  const copy = [...entries];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }
  return copy;
}

export function startSession(
  entries: WordEntry[],
  mode: Mode,
  now: number,
  options: StartOptions = {},
): SessionState {
  if (entries.length === 0) {
    throw new Error("词库为空，无法开始练习");
  }
  const config: SessionConfig = {
    mode,
    durationMs: options.durationMs ?? CICADA_DURATION_MS,
    errorLimit: options.errorLimit ?? CLASSIC_ERROR_LIMIT,
    shuffle: options.shuffle ?? true,
  };
  const random = options.random ?? Math.random;
  const queue = config.shuffle ? shuffleEntries(entries, random) : [...entries];
  const first = queue[0];
  if (first === undefined) {
    throw new Error("词库为空，无法开始练习");
  }
  return {
    status: "running",
    mode,
    config,
    queue,
    queueIndex: 0,
    wordWeights: queue.map(() => 1),
    typing: createTypingState(first),
    metrics: { correctLetters: 0, completedWords: 0, errors: 0 },
    keyErrors: [],
    random,
    startedAt: now,
    endedAt: null,
    finishReason: null,
  };
}

export function elapsedMs(state: SessionState, now: number): number {
  return Math.max(0, (state.endedAt ?? now) - state.startedAt);
}

export function remainingMs(state: SessionState, now: number): number {
  return Math.max(0, state.config.durationMs - elapsedMs(state, now));
}

export function finishSession(
  state: SessionState,
  now: number,
  reason: FinishReason,
): SessionState {
  if (state.status === "finished") return state;
  return {
    ...state,
    status: "finished",
    endedAt: Math.max(now, state.startedAt),
    finishReason: reason,
  };
}

function nextQueueIndex(state: SessionState): number {
  const length = state.queue.length;
  if (!state.config.shuffle || length <= 1) {
    return (state.queueIndex + 1) % length;
  }

  let total = 0;
  for (let index = 0; index < length; index += 1) {
    if (index === state.queueIndex) continue;
    total += state.wordWeights[index] ?? 1;
  }
  if (total <= 0) return (state.queueIndex + 1) % length;

  let ticket = state.random() * total;
  for (let index = 0; index < length; index += 1) {
    if (index === state.queueIndex) continue;
    ticket -= state.wordWeights[index] ?? 1;
    if (ticket < 0) return index;
  }

  for (let index = 0; index < length; index += 1) {
    if (index !== state.queueIndex) return index;
  }
  return state.queueIndex;
}

function advanceWord(state: SessionState): SessionState {
  const nextIndex = nextQueueIndex(state);
  const next = state.queue[nextIndex];
  if (next === undefined) return state;
  return {
    ...state,
    queueIndex: nextIndex,
    typing: createTypingState(next),
  };
}

function recordKeyError(
  stats: KeyErrorStat[],
  expected: string,
  typed: string,
): KeyErrorStat[] {
  const index = stats.findIndex(
    (stat) => stat.expected === expected && stat.typed === typed,
  );
  if (index === -1) {
    return [...stats, { expected, typed, count: 1 }];
  }
  return stats.map((stat, current) =>
    current === index ? { ...stat, count: stat.count + 1 } : stat,
  );
}

function boostCurrentWord(state: SessionState): number[] {
  return state.wordWeights.map((weight, index) =>
    index === state.queueIndex ? weight + WORD_ERROR_WEIGHT_BOOST : weight,
  );
}

export function tick(state: SessionState, now: number): SessionState {
  if (state.status !== "running") return state;
  if (state.mode === "cicada" && now - state.startedAt >= state.config.durationMs) {
    return finishSession(state, state.startedAt + state.config.durationMs, "time");
  }
  return state;
}

export function handleLetter(state: SessionState, char: string, now: number): SessionState {
  const current = tick(state, now);
  if (current.status !== "running") return current;

  const result = typeLetter(current.typing, char);

  if (result.outcome === "error") {
    const errors = current.metrics.errors + 1;
    const expected = current.typing.letters[current.typing.cursor] ?? "";
    const typed = char.toLowerCase();
    const keyErrors =
      expected.length > 0
        ? recordKeyError(current.keyErrors, expected, typed)
        : current.keyErrors;
    const next: SessionState = {
      ...current,
      typing: result.state,
      metrics: { ...current.metrics, errors },
      keyErrors,
      wordWeights: boostCurrentWord(current),
    };
    if (next.mode === "classic" && errors >= next.config.errorLimit) {
      return finishSession(next, now, "errors");
    }
    return next;
  }

  if (result.outcome === "correct" || result.outcome === "completed") {
    const correctLetters = current.metrics.correctLetters + 1;
    const completedWords =
      result.outcome === "completed"
        ? current.metrics.completedWords + 1
        : current.metrics.completedWords;
    const next: SessionState = {
      ...current,
      typing: result.state,
      metrics: { ...current.metrics, correctLetters, completedWords },
    };
    return result.outcome === "completed" ? advanceWord(next) : next;
  }

  return current;
}

export function handleBackspace(state: SessionState, now: number): SessionState {
  const current = tick(state, now);
  if (current.status !== "running") return current;
  const result = clearError(current.typing);
  if (!result.cleared) return current;
  return { ...current, typing: result.state };
}

export function errorRate(state: SessionState): number {
  const total = state.metrics.correctLetters + state.metrics.errors;
  if (total === 0) return 0;
  return Math.round((state.metrics.errors / total) * 1000) / 10;
}

export function topKeyErrors(
  state: SessionState,
  limit = KEY_ERROR_TOP_LIMIT,
): KeyErrorStat[] {
  return [...state.keyErrors]
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.expected.localeCompare(b.expected) ||
        a.typed.localeCompare(b.typed),
    )
    .slice(0, limit);
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
