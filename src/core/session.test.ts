import { describe, expect, it } from "vitest";
import { buildResultSpec } from "./result";
import {
  CICADA_DURATION_MS,
  KEY_ERROR_TOP_LIMIT,
  WORD_ERROR_WEIGHT_BOOST,
  errorRate,
  formatClock,
  formatDuration,
  handleBackspace,
  handleLetter,
  startSession,
  tick,
  topKeyErrors,
  type SessionState,
} from "./session";
import { toEntry } from "./wordbank";

const PROGRAM = toEntry("编程", "bian cheng");
const CODE = toEntry("代码", "dai ma");
const entries = [PROGRAM, CODE];

function classic(now = 0): SessionState {
  return startSession(entries, "classic", now, { shuffle: false });
}

function cicada(now = 0): SessionState {
  return startSession(entries, "cicada", now, { shuffle: false });
}

function typeText(state: SessionState, text: string, now = 0): SessionState {
  let next = state;
  for (const char of text) next = handleLetter(next, char, now);
  return next;
}

function makeError(state: SessionState, now = 0): SessionState {
  const errored = handleLetter(state, "x", now);
  return handleBackspace(errored, now);
}

function completeCurrent(state: SessionState, now = 0): SessionState {
  let next = state;
  for (const char of next.typing.letters.join("")) {
    next = handleLetter(next, char, now);
  }
  return next;
}

describe("session start", () => {
  it("refuses an empty word bank", () => {
    expect(() => startSession([], "cicada", 0)).toThrow("词库为空");
  });

  it("keeps the source order when shuffle is disabled", () => {
    const state = classic();
    expect(state.queue.map((entry) => entry.word)).toEqual(["编程", "代码"]);
    expect(state.typing.entry.word).toBe("编程");
    expect(state.status).toBe("running");
  });

  it("uses the default mode configuration", () => {
    const state = cicada();
    expect(state.config.durationMs).toBe(CICADA_DURATION_MS);
    expect(CICADA_DURATION_MS).toBe(110_000);
    expect(classic().config.errorLimit).toBe(3);
  });
});

describe("cicada mode", () => {
  it("supports a custom time limit", () => {
    const state = startSession(entries, "cicada", 0, { durationMs: 30_000 });
    expect(tick(state, 29_999).status).toBe("running");
    const ended = tick(state, 30_000);
    expect(ended.status).toBe("finished");
    expect(ended.finishReason).toBe("time");
  });

  it("ends exactly at the time limit", () => {
    const state = cicada(1000);
    expect(tick(state, 1000 + 109_999).status).toBe("running");
    const ended = tick(state, 1000 + 110_000);
    expect(ended.status).toBe("finished");
    expect(ended.finishReason).toBe("time");
    expect(ended.endedAt).toBe(111_000);
  });

  it("keeps running after an error", () => {
    const errored = handleLetter(cicada(), "x", 0);
    expect(errored.metrics.errors).toBe(1);
    expect(errored.status).toBe("running");

    const recovered = handleBackspace(errored, 100);
    expect(recovered.status).toBe("running");
    expect(recovered.typing.error).toBeNull();
  });

  it("ignores input after time has run out", () => {
    const ended = tick(cicada(), CICADA_DURATION_MS);
    const after = handleLetter(ended, "b", CICADA_DURATION_MS + 1);
    expect(after).toBe(ended);
    expect(after.metrics.correctLetters).toBe(0);
  });
});

describe("classic mode", () => {
  it("continues below the error limit", () => {
    let state = classic();
    state = makeError(state);
    expect(state.status).toBe("running");
    state = makeError(state);
    expect(state.status).toBe("running");
    expect(state.metrics.errors).toBe(2);
  });

  it("ends immediately on the third error", () => {
    let state = classic();
    state = makeError(state, 10);
    state = makeError(state, 20);
    state = handleLetter(state, "x", 30);
    expect(state.status).toBe("finished");
    expect(state.finishReason).toBe("errors");
    expect(state.metrics.errors).toBe(3);
    expect(state.endedAt).toBe(30);
  });

  it("counts a blocked repeat as no extra error", () => {
    let state = handleLetter(classic(), "x", 0);
    state = handleLetter(state, "x", 1);
    expect(state.metrics.errors).toBe(1);
  });
});

describe("metrics", () => {
  it("counts letters and completed words", () => {
    let state = cicada();
    state = typeText(state, "biancheng");
    expect(state.metrics.correctLetters).toBe(9);
    expect(state.metrics.completedWords).toBe(1);
    expect(state.typing.entry.word).toBe("代码");
    expect(state.typing.cursor).toBe(0);
  });

  it("does not count backspaces or errors as letters", () => {
    let state = cicada();
    state = handleLetter(state, "x", 0);
    state = handleBackspace(state, 0);
    expect(state.metrics.correctLetters).toBe(0);
    expect(state.metrics.errors).toBe(1);
  });

  it("computes error rate as errors over all keystrokes", () => {
    let state = cicada();
    state = typeText(state, "biancheng");
    state = handleLetter(state, "x", 0);
    expect(state.metrics.correctLetters).toBe(9);
    expect(state.metrics.errors).toBe(1);
    expect(errorRate(state)).toBe(10);
  });

  it("formats durations", () => {
    expect(formatDuration(110_000)).toBe("1:50");
    expect(formatDuration(42_000)).toBe("0:42");
    expect(formatClock(109_999)).toBe("1:50");
    expect(formatClock(0)).toBe("0:00");
  });
});

describe("result spec", () => {
  it("summarizes a cicada run", () => {
    let state = cicada(0);
    state = typeText(state, "biancheng");
    state = tick(state, CICADA_DURATION_MS);
    const spec = buildResultSpec(state);

    expect(spec.modeLabel).toBe("蝉模式");
    expect(spec.elapsedText).toBe("1:50");
    expect(spec.subline).toContain("用时 1:50");
    expect(spec.stats.map((stat) => stat.value)).toEqual(["9", "1", "0", "0%"]);
    expect(spec.keyErrors).toEqual([]);
  });

  it("summarizes a classic run", () => {
    let state = classic(0);
    state = makeError(state, 1000);
    state = makeError(state, 2000);
    state = handleLetter(state, "x", 3000);
    const spec = buildResultSpec(state);

    expect(spec.modeLabel).toBe("经典模式");
    expect(spec.elapsedText).toBe("0:03");
    expect(spec.stats[2]?.value).toBe("3");
    expect(spec.errorRate).toBe(100);
    expect(spec.keyErrors[0]?.expected).toBe("b");
    expect(spec.keyErrors[0]?.typed).toBe("x");
    expect(spec.keyErrors[0]?.count).toBe(3);
  });
});

describe("key error statistics", () => {
  it("counts expected-to-typed key pairs", () => {
    let state = cicada(0);
    state = handleLetter(state, "i", 0);
    expect(state.keyErrors).toEqual([{ expected: "b", typed: "i", count: 1 }]);
    state = handleBackspace(state, 1);
    state = handleLetter(state, "i", 2);
    state = handleBackspace(state, 3);
    state = makeError(state, 4);

    expect(topKeyErrors(state)).toEqual([
      { expected: "b", typed: "i", count: 2 },
      { expected: "b", typed: "x", count: 1 },
    ]);
  });

  it("returns at most the top five pairs ordered by count", () => {
    const bank = [
      toEntry("编程", "bian cheng"),
      toEntry("代码", "dai ma"),
      toEntry("程序", "cheng xu"),
      toEntry("函数", "han shu"),
      toEntry("数组", "shu zu"),
      toEntry("逻辑", "luo ji"),
    ];
    let state = startSession(bank, "cicada", 0, { shuffle: false });
    for (let index = 0; index < bank.length; index += 1) {
      state = handleLetter(state, "z", index);
      state = handleBackspace(state, index);
      if (index === 0) {
        state = handleLetter(state, "z", index);
        state = handleBackspace(state, index);
      }
      state = completeCurrent(state, index);
    }

    const top = topKeyErrors(state);
    expect(top).toHaveLength(KEY_ERROR_TOP_LIMIT);
    expect(top[0]).toEqual({ expected: "b", typed: "z", count: 2 });
    expect(top.slice(1).map((stat) => stat.expected)).toEqual(["c", "d", "h", "l"]);
  });
});

describe("mistake-weighted word selection", () => {
  const bank = [
    toEntry("编程", "bian cheng"),
    toEntry("代码", "dai ma"),
    toEntry("程序", "cheng xu"),
  ];

  function createRandom(): () => number {
    let calls = 0;
    return () => {
      calls += 1;
      return calls <= 2 ? 0 : 0.6;
    };
  }

  it("raises the weight and appearance probability of a mistaken word", () => {
    let state = startSession(bank, "cicada", 0, { random: createRandom() });
    expect(state.typing.entry.word).toBe("代码");

    state = makeError(state, 0);
    expect(state.wordWeights[state.queueIndex]).toBe(1 + WORD_ERROR_WEIGHT_BOOST);

    state = completeCurrent(state, 1);
    expect(state.typing.entry.word).toBe("编程");
    state = completeCurrent(state, 2);
    expect(state.typing.entry.word).toBe("代码");
  });

  it("uses uniform weights when no mistakes were made", () => {
    let state = startSession(bank, "cicada", 0, { random: createRandom() });
    expect(state.typing.entry.word).toBe("代码");
    state = completeCurrent(state, 1);
    expect(state.typing.entry.word).toBe("编程");
    state = completeCurrent(state, 2);
    expect(state.typing.entry.word).toBe("程序");
  });
});
