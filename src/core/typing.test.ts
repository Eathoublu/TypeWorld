import { describe, expect, it } from "vitest";
import { toEntry } from "./wordbank";
import {
  clearError,
  createTypingState,
  isLetter,
  slotStatus,
  typeLetter,
  type TypingState,
} from "./typing";

const entry = toEntry("编程", "bian cheng");

function typeAll(text: string): TypingState {
  let state = createTypingState(entry);
  for (const char of text) {
    state = typeLetter(state, char).state;
  }
  return state;
}

describe("typing engine", () => {
  it("creates one letter slot per pinyin letter", () => {
    const state = createTypingState(entry);
    expect(state.letters).toEqual(["b", "i", "a", "n", "c", "h", "e", "n", "g"]);
    expect(state.cursor).toBe(0);
    expect(state.error).toBeNull();
    expect(state.completed).toBe(false);
  });

  it("advances on correct letters and accepts uppercase", () => {
    let state = createTypingState(entry);
    const first = typeLetter(state, "B");
    expect(first.outcome).toBe("correct");
    state = first.state;
    expect(state.cursor).toBe(1);
    expect(state.letters[0]).toBe("b");
    expect(state.error).toBeNull();
  });

  it("marks a wrong letter as an error without advancing", () => {
    const result = typeLetter(createTypingState(entry), "x");
    expect(result.outcome).toBe("error");
    expect(result.state.error).toBe("x");
    expect(result.state.cursor).toBe(0);
  });

  it("blocks further letters until the error is cleared", () => {
    const errored = typeLetter(createTypingState(entry), "x").state;
    const blocked = typeLetter(errored, "b");
    expect(blocked.outcome).toBe("blocked");
    expect(blocked.state.cursor).toBe(0);
    expect(blocked.state.error).toBe("x");

    const cleared = clearError(errored);
    expect(cleared.cleared).toBe(true);
    expect(cleared.state.error).toBeNull();

    const retried = typeLetter(cleared.state, "b");
    expect(retried.outcome).toBe("correct");
    expect(retried.state.cursor).toBe(1);
  });

  it("does not allow deleting already-correct letters", () => {
    const state = typeLetter(createTypingState(entry), "b").state;
    const backspace = clearError(state);
    expect(backspace.cleared).toBe(false);
    expect(backspace.state.cursor).toBe(1);
  });

  it("ignores non-letter input", () => {
    for (const char of ["1", " ", "-", "。", "😀"]) {
      const result = typeLetter(createTypingState(entry), char);
      expect(result.outcome).toBe("ignored");
      expect(result.state.cursor).toBe(0);
      expect(result.state.error).toBeNull();
    }
    expect(isLetter("a")).toBe(true);
    expect(isLetter("1")).toBe(false);
  });

  it("completes the word after the final letter", () => {
    const state = typeAll("biancheng");
    expect(state.completed).toBe(true);
    expect(state.cursor).toBe(9);
    const after = typeLetter(state, "x");
    expect(after.outcome).toBe("ignored");
  });

  it("reports slot status for rendering", () => {
    let state = createTypingState(entry);
    expect(slotStatus(state, 0)).toBe("active");
    expect(slotStatus(state, 1)).toBe("pending");

    state = typeLetter(state, "b").state;
    expect(slotStatus(state, 0)).toBe("correct");
    expect(slotStatus(state, 1)).toBe("active");

    state = typeLetter(state, "x").state;
    expect(slotStatus(state, 1)).toBe("error");
  });
});
