import type { Mode, WordBank } from "../types";
import { CICADA_DURATION_OPTIONS, formatDuration } from "../core/session";
import { h } from "./dom";
import { mascot } from "./mascot";

export interface StartViewOptions {
  banks: WordBank[];
  selectedBankId: string;
  cicadaDurationMs: number;
  onStart: (mode: Mode) => void;
  onCicadaDurationChange: (ms: number) => void;
  onSelectBank: (id: string) => void;
  onImport: () => void;
  onDeleteBank: (id: string) => void;
}

function modeCard(options: {
  kind: Mode;
  emoji: string;
  title: string;
  badge: string;
  description: string;
  chips: string[];
  extra?: HTMLElement | null;
  onStart: (mode: Mode) => void;
}): HTMLElement {
  const start = h("button", {
    class: "btn btn--primary mode-start",
    text: `开始${options.title}`,
    attrs: { type: "button" },
  });
  start.addEventListener("click", () => options.onStart(options.kind));

  return h("article", { class: `mode-card mode-card--${options.kind}` }, [
    h("div", { class: "mode-card-top" }, [
      h("div", { class: "mode-icon", text: options.emoji, attrs: { "aria-hidden": "true" } }),
      h("span", { class: "mode-badge-pill", text: options.badge }),
    ]),
    h("h2", { class: "mode-title", text: options.title }),
    h("p", { class: "mode-desc", text: options.description }),
    h(
      "div",
      { class: "mode-chips" },
      options.chips.map((chip) => h("span", { class: "mini-chip", text: chip })),
    ),
    options.extra ?? null,
    start,
  ]);
}

export function createStartView(options: StartViewOptions): HTMLElement {
  const selectedBank =
    options.banks.find((bank) => bank.id === options.selectedBankId) ?? options.banks[0];

  const select = h("select", {
    class: "bank-select",
    attrs: { "aria-label": "选择词库" },
  });
  options.banks.forEach((bank) => {
    select.append(
      h("option", {
        text: bank.name,
        attrs: { value: bank.id, selected: bank.id === selectedBank?.id },
      }),
    );
  });
  select.addEventListener("change", () => {
    options.onSelectBank(select.value);
  });

  const count = h("span", {
    class: "bank-count",
    text: `共 ${selectedBank?.entries.length ?? 0} 条词条`,
  });

  const durationSelect = h("select", {
    class: "duration-select",
    attrs: { "aria-label": "蝉模式本轮时长" },
  });
  CICADA_DURATION_OPTIONS.forEach((ms) => {
    durationSelect.append(
      h("option", {
        text: formatDuration(ms),
        attrs: { value: String(ms), selected: ms === options.cicadaDurationMs },
      }),
    );
  });
  durationSelect.addEventListener("change", () => {
    options.onCicadaDurationChange(Number(durationSelect.value));
  });

  const durationRow = h("label", { class: "duration-pick" }, [
    h("span", { class: "duration-label", text: "本轮时长" }),
    durationSelect,
  ]);

  const deleteButton =
    selectedBank !== undefined && !selectedBank.builtin
      ? h("button", {
          class: "btn btn--danger btn--small",
          text: "删除这个词库",
          attrs: { type: "button" },
          on: { click: () => options.onDeleteBank(selectedBank.id) },
        })
      : null;

  return h("section", { class: "screen start-screen" }, [
    h("div", { class: "bg-blob bg-blob--1", attrs: { "aria-hidden": "true" } }),
    h("div", { class: "bg-blob bg-blob--2", attrs: { "aria-hidden": "true" } }),
    h("div", { class: "bg-blob bg-blob--3", attrs: { "aria-hidden": "true" } }),

    h("header", { class: "hero" }, [
      mascot("happy", "mascot mascot--hero"),
      h("div", { class: "hero-copy" }, [
        h("p", { class: "hero-kicker", text: "手机拼音 · 盲打训练场" }),
        h("h1", { class: "hero-title", text: "拼写星球" }),
        h("p", {
          class: "hero-sub",
          text: "看汉字，敲拼音。一个字母一个坑，把每种尺寸的手机键盘都练成肌肉记忆。",
        }),
      ]),
    ]),

    h("div", { class: "how-strip" }, [
      h("span", { class: "how-step", text: "① 看汉字" }),
      h("span", { class: "how-arrow", text: "→" }),
      h("span", { class: "how-step", text: "② 想拼音" }),
      h("span", { class: "how-arrow", text: "→" }),
      h("span", { class: "how-step", text: "③ 英文键盘敲字母" }),
      h("span", { class: "how-note", text: "打错会飙红，必须删掉重打" }),
    ]),

    h("div", { class: "mode-grid" }, [
      modeCard({
        kind: "cicada",
        emoji: "🌿",
        title: "蝉模式",
        badge: `${formatDuration(options.cicadaDurationMs)} 不间断`,
        description: "倒计时内不停手，结束后统计最终字数与错误率。适合每天打一轮，稳稳涨手感。",
        chips: ["倒计时", "错误不中断", "看错误率"],
        extra: durationRow,
        onStart: options.onStart,
      }),
      modeCard({
        kind: "classic",
        emoji: "🎯",
        title: "经典模式",
        badge: "3 次失误",
        description: "不限时间，容许失误，但错满三次就结束。记录用时与完成个数，逼自己又快又准。",
        chips: ["不限时", "三条命", "看速度"],
        onStart: options.onStart,
      }),
    ]),

    h("section", { class: "bank-panel", attrs: { "aria-label": "词库设置" } }, [
      h("div", { class: "bank-main" }, [
        h("span", { class: "bank-label", text: "当前词库" }),
        select,
        count,
      ]),
      h("div", { class: "bank-actions" }, [
        h("button", {
          class: "btn btn--secondary btn--small",
          text: "导入词库",
          attrs: { type: "button" },
          on: { click: () => options.onImport() },
        }),
        deleteButton,
      ]),
    ]),

    h("footer", { class: "start-foot" }, [
      h("span", { text: "只用英文键盘 · 不用输入法联想 · 打错自动飙红" }),
      h("span", { text: "内置 IT 词库，也可以导入自己的词表" }),
    ]),
  ]);
}
