import type { SessionState } from "../core/session";
import { errorRate, formatClock, formatDuration, remainingMs } from "../core/session";
import { isLetter, type TypingState } from "../core/typing";
import { lettersForWord } from "../core/wordbank";
import type { WordEntry } from "../types";
import { h } from "./dom";

export interface TypingViewOptions {
  session: SessionState;
  onLetter: (char: string) => void;
  onBackspace: () => void;
  onExit: () => void;
  onRestart: () => void;
  onComposition: () => void;
  onBlockedPaste: () => void;
}

export interface TypingView {
  root: HTMLElement;
  update: (state: SessionState, now: number) => void;
  focus: () => void;
  destroy: () => void;
}

interface SlotRef {
  element: HTMLElement;
  glyph: HTMLElement;
  target: string;
}

const MODE_LABEL = { cicada: "蝉模式", classic: "经典模式" } as const;

export function createTypingView(options: TypingViewOptions): TypingView {
  let currentWord: WordEntry | null = null;
  let slots: SlotRef[] = [];
  let syllableEls: HTMLElement[] = [];
  let composing = false;
  let destroyed = false;

  const wordGrid = h("div", { class: "word-grid" });
  const hint = h("div", { class: "typing-hint", text: "用英文键盘一个字母一个字母地敲" });
  const notice = h("div", {
    class: "ime-notice",
    text: "检测到输入法联想，请切换到英文键盘再继续",
    attrs: { role: "alert" },
  });
  notice.hidden = true;

  const stage = h(
    "main",
    { class: "typing-stage", attrs: { "aria-label": "打字区域，点击唤起键盘" } },
    [wordGrid, hint, notice],
  );

  const modeBadge = h("div", {
    class: "mode-badge",
    text:
      options.session.mode === "cicada"
        ? `${MODE_LABEL.cicada} · ${formatDuration(options.session.config.durationMs)}`
        : `${MODE_LABEL.classic} · ${options.session.config.errorLimit} 次失误`,
  });

  const exitButton = h("button", {
    class: "icon-btn",
    text: "退出",
    attrs: { type: "button", "aria-label": "退出本次练习" },
    on: { click: () => options.onExit() },
  });
  const restartButton = h("button", {
    class: "icon-btn",
    text: "重开",
    attrs: { type: "button", "aria-label": "重新开始本次模式" },
    on: {
      click: () => {
        options.onRestart();
        window.setTimeout(() => input.focus({ preventScroll: true }), 0);
      },
    },
  });

  const timeChip = statChip(options.session.mode === "cicada" ? "剩余" : "用时", "0:00");
  const lettersChip = statChip("字母", "0");
  const wordsChip = statChip("词", "0");
  const errorsChip = statChip(options.session.mode === "classic" ? "机会" : "失误", "0");

  const progressFill = h("div", { class: "progress-fill" });
  const progress = h(
    "div",
    {
      class: "progress-track",
      attrs: {
        role: "progressbar",
        "aria-label": "当前词进度",
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": "0",
      },
    },
    [progressFill],
  );

  const tapHint = h("div", {
    class: "tap-hint",
    text: "轻点屏幕，唤起手机键盘",
  });

  const input = h("input", {
    class: "ghost-input",
    attrs: {
      type: "text",
      inputmode: "text",
      autocapitalize: "off",
      autocomplete: "off",
      autocorrect: "off",
      spellcheck: "false",
      enterkeyhint: "done",
      "aria-label": "拼音输入",
    },
  });

  const screen = h(
    "section",
    { class: "screen typing-screen is-unfocused" },
    [
      h("header", { class: "topbar" }, [exitButton, modeBadge, restartButton]),
      h("div", { class: "stats-row" }, [timeChip.root, lettersChip.root, wordsChip.root, errorsChip.root]),
      progress,
      stage,
      h("div", { class: "typing-foot" }, [tapHint, input]),
    ],
  );

  const handleLetterBatch = (raw: string): void => {
    for (const char of Array.from(raw)) {
      if (isLetter(char)) options.onLetter(char);
    }
  };

  const onInput = (): void => {
    if (composing) return;
    const raw = input.value;
    input.value = "";
    handleLetterBatch(raw);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Backspace") {
      event.preventDefault();
      options.onBackspace();
    }
  };

  const onBeforeInput = (event: InputEvent): void => {
    if (event.inputType === "deleteContentBackward") {
      event.preventDefault();
      options.onBackspace();
    }
  };

  const onCompositionStart = (): void => {
    composing = true;
    notice.hidden = false;
    options.onComposition();
  };

  const onCompositionEnd = (): void => {
    composing = false;
    input.value = "";
    notice.hidden = true;
  };

  const onPaste = (event: ClipboardEvent): void => {
    event.preventDefault();
    options.onBlockedPaste();
  };

  const onFocus = (): void => {
    screen.classList.remove("is-unfocused");
  };

  const onBlur = (): void => {
    screen.classList.add("is-unfocused");
  };

  const viewport = window.visualViewport;
  const syncKeyboard = (): void => {
    const height = viewport?.height ?? window.innerHeight;
    const offset = viewport?.offsetTop ?? 0;
    const overlap = window.innerHeight - height - offset;
    screen.classList.toggle("keyboard-open", overlap > 120);
  };

  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("beforeinput", onBeforeInput as EventListener);
  input.addEventListener("compositionstart", onCompositionStart);
  input.addEventListener("compositionend", onCompositionEnd);
  input.addEventListener("paste", onPaste);
  input.addEventListener("focus", onFocus);
  input.addEventListener("blur", onBlur);
  stage.addEventListener("click", () => input.focus({ preventScroll: true }));
  viewport?.addEventListener("resize", syncKeyboard);
  window.addEventListener("resize", syncKeyboard);
  syncKeyboard();

  function renderWord(entry: WordEntry): void {
    currentWord = entry;
    slots = [];
    syllableEls = [];
    const columns = lettersForWord(entry).map((block, syllableIndex) => {
      const syllableSlots = Array.from({ length: block.length }, (_, offset) => {
        const index = block.start + offset;
        const target = entry.syllables[syllableIndex]?.[offset] ?? "";
        const glyph = h("span", { class: "slot-glyph", text: target });
        const slot = h("span", {
          class: "slot",
          attrs: { "data-index": index, "aria-hidden": "true" },
        }, [glyph]);
        slots[index] = { element: slot, glyph, target };
        return slot;
      });
      const hanzi = h("span", { class: "hanzi", text: entry.word[syllableIndex] ?? "" });
      const column = h("div", { class: "syllable" }, [
        hanzi,
        h("div", { class: "slots" }, syllableSlots),
      ]);
      syllableEls[syllableIndex] = hanzi;
      return column;
    });

    wordGrid.replaceChildren(...columns);
    stage.setAttribute(
      "aria-label",
      `当前词：${entry.word}，拼音：${entry.pinyin}，点击唤起键盘`,
    );
    hint.hidden = false;
  }

  function updateSlots(state: SessionState): void {
    const typing = state.typing;
    if (currentWord !== typing.entry) renderWord(typing.entry);

    let activeSyllable = -1;
    let start = 0;
    for (let i = 0; i < typing.entry.syllables.length; i += 1) {
      const length = typing.entry.syllables[i]?.length ?? 0;
      if (typing.cursor >= start && typing.cursor < start + length) {
        activeSyllable = i;
        break;
      }
      start += length;
    }
    if (activeSyllable === -1 && typing.entry.syllables.length > 0) {
      activeSyllable = typing.entry.syllables.length - 1;
    }

    syllableEls.forEach((element, index) => {
      element.classList.toggle("is-active", index === activeSyllable);
    });

    slots.forEach((slot, index) => {
      const isError = index === typing.cursor && typing.error !== null;
      const isCorrect = index < typing.cursor;
      const isActive = index === typing.cursor && typing.error === null;
      slot.element.classList.toggle("is-correct", isCorrect);
      slot.element.classList.toggle("is-error", isError);
      slot.element.classList.toggle("is-active", isActive && !typing.completed);
      slot.glyph.textContent = isError ? (typing.error ?? "") : slot.target;
    });

    const total = typing.letters.length;
    const percent = total === 0 ? 0 : Math.round((typing.cursor / total) * 100);
    progressFill.style.width = `${percent}%`;
    progress.setAttribute("aria-valuenow", String(percent));
    hint.hidden = typing.error === null;
    if (typing.error !== null) {
      hint.textContent = `打错啦～ 应为「${slotTarget(typing, typing.cursor)}」，按退格删掉重打`;
    } else {
      hint.textContent = "用英文键盘一个字母一个字母地敲";
    }
  }

  function updateStats(state: SessionState, now: number): void {
    if (state.mode === "cicada") {
      const remaining = remainingMs(state, now);
      timeChip.set(formatClock(remaining));
      modeBadge.textContent = `${MODE_LABEL.cicada} · ${formatClock(remaining)}`;
    } else {
      const elapsed = state.endedAt !== null ? state.endedAt - state.startedAt : now - state.startedAt;
      timeChip.set(formatClock(elapsed));
      const left = Math.max(0, state.config.errorLimit - state.metrics.errors);
      modeBadge.textContent = `${MODE_LABEL.classic} · 剩 ${left} 次`;
    }
    lettersChip.set(String(state.metrics.correctLetters));
    wordsChip.set(String(state.metrics.completedWords));
    const errors = state.metrics.errors;
    if (state.mode === "classic") {
      const left = Math.max(0, state.config.errorLimit - errors);
      errorsChip.set(`${"♥".repeat(left)}${"♡".repeat(errors)}`);
      errorsChip.root.setAttribute("aria-label", `剩余 ${left} 次机会`);
    } else {
      errorsChip.set(String(errors));
    }
    errorsChip.root.dataset.errors = String(state.metrics.errors);
    errorsChip.root.dataset.rate = String(errorRate(state));
  }

  function update(state: SessionState, now: number): void {
    if (destroyed) return;
    updateSlots(state);
    updateStats(state, now);
  }

  function focus(): void {
    input.focus({ preventScroll: true });
  }

  function destroy(): void {
    destroyed = true;
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKeyDown);
    input.removeEventListener("beforeinput", onBeforeInput as EventListener);
    input.removeEventListener("compositionstart", onCompositionStart);
    input.removeEventListener("compositionend", onCompositionEnd);
    input.removeEventListener("paste", onPaste);
    input.removeEventListener("focus", onFocus);
    input.removeEventListener("blur", onBlur);
    viewport?.removeEventListener("resize", syncKeyboard);
    window.removeEventListener("resize", syncKeyboard);
  }

  renderWord(options.session.typing.entry);
  update(options.session, Date.now());

  return { root: screen, update, focus, destroy };
}

function slotTarget(state: TypingState, index: number): string {
  return state.letters[index] ?? "";
}

function statChip(label: string, value: string): { root: HTMLElement; set: (value: string) => void } {
  const valueEl = h("strong", { class: "stat-value", text: value });
  const root = h("div", { class: "stat-chip" }, [
    h("span", { class: "stat-label", text: label }),
    valueEl,
  ]);
  return {
    root,
    set: (next: string) => {
      valueEl.textContent = next;
    },
  };
}
