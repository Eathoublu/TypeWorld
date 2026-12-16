import type { WordEntry } from "../types";
import { entryLetters } from "./wordbank";

export interface TypingState {
  entry: WordEntry;
  letters: string[];
  cursor: number;
  error: string | null;
  completed: boolean;
}

export type KeyOutcome = "correct" | "completed" | "error" | "ignored" | "blocked";

export type SlotStatus = "correct" | "error" | "active" | "pending";

const LETTER = /^[A-Za-z]$/;

export function createTypingState(entry: WordEntry): TypingState {
  return {
    entry,
    letters: entryLetters(entry),
    cursor: 0,
    error: null,
    completed: false,
  };
}

export function isLetter(char: string): boolean {
  return LETTER.test(char);
}

export function typeLetter(
  state: TypingState,
  char: string,
): { state: TypingState; outcome: KeyOutcome } {
  if (state.completed) return { state, outcome: "ignored" };
  if (state.error !== null) return { state, outcome: "blocked" };
  if (!isLetter(char)) return { state, outcome: "ignored" };

  const expected = state.letters[state.cursor];
  const typed = char.toLowerCase();

  if (typed !== expected) {
    return {
      state: { ...state, error: typed },
      outcome: "error",
    };
  }

  const cursor = state.cursor + 1;
  const completed = cursor >= state.letters.length;
  return {
    state: { ...state, cursor, completed },
    outcome: completed ? "completed" : "correct",
  };
}

export function clearError(state: TypingState): { state: TypingState; cleared: boolean } {
  if (state.error === null) return { state, cleared: false };
  return { state: { ...state, error: null }, cleared: true };
}

export function slotStatus(state: TypingState, index: number): SlotStatus {
  if (index < state.cursor) return "correct";
  if (index === state.cursor && state.error !== null) return "error";
  if (index === state.cursor) return "active";
  return "pending";
}
