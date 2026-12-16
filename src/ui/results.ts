import type { ResultCardSpec } from "../types";
import {
  downloadResultCard,
  shareOrDownloadResultCard,
} from "../export/result-card";
import { h } from "./dom";
import { mascot } from "./mascot";
import { showToast } from "./toast";

export interface ResultsViewOptions {
  spec: ResultCardSpec;
  onReplay: () => void;
  onHome: () => void;
}

function formatRate(rate: number): string {
  return Number.isInteger(rate) ? String(rate) : rate.toFixed(1);
}

function createKeyErrorPanel(spec: ResultCardSpec): HTMLElement {
  const rows = spec.keyErrors.map((stat, index) =>
    h("li", { class: "key-error-row" }, [
      h("span", { class: "key-error-rank", text: String(index + 1) }),
      h("span", { class: "key-error-pair" }, [
        h("kbd", { class: "key-error-key key-error-key--expected", text: stat.expected }),
        h("span", { class: "key-error-arrow", text: "→" }),
        h("kbd", { class: "key-error-key key-error-key--typed", text: stat.typed }),
      ]),
      h("span", { class: "key-error-count", text: `${stat.count} 次` }),
    ]),
  );

  return h("div", { class: "key-error-panel" }, [
    h("div", { class: "key-error-head" }, [
      h("strong", { text: "易错键位 Top5" }),
      h("span", { text: "应打 → 实际" }),
    ]),
    rows.length > 0
      ? h("ul", { class: "key-error-list" }, rows)
      : h("p", { class: "key-error-empty", text: "本局零失误，键位很稳！" }),
  ]);
}

export function createResultsView(options: ResultsViewOptions): HTMLElement {
  const { spec } = options;

  const statCards = spec.stats.map((stat, index) =>
    h("div", { class: `result-stat result-stat--${(index % 4) + 1}` }, [
      h("span", { class: "result-stat-label", text: stat.label }),
      h("strong", { class: "result-stat-value", text: stat.value }),
      stat.hint !== undefined
        ? h("span", { class: "result-stat-hint", text: stat.hint })
        : null,
    ]),
  );

  const card = h("div", { class: "result-card", attrs: { "aria-label": "成绩单预览" } }, [
    h("div", { class: "result-card-top" }, [
      mascot(spec.errorRate <= 5 ? "wink" : "happy", "mascot mascot--small"),
      h("div", { class: "result-brand" }, [
        h("strong", { text: "拼写星球" }),
        h("span", { text: "手机拼音盲打训练场" }),
      ]),
      h("span", { class: "mode-pill", text: `${spec.modeEmoji} ${spec.modeLabel}` }),
    ]),
    h("h2", { class: "result-headline", text: spec.headline }),
    h("p", { class: "result-subline", text: spec.subline }),
    h("div", { class: "result-stats" }, statCards),
    createKeyErrorPanel(spec),
    h("div", { class: "result-meta" }, [
      h("span", { class: "result-time", text: `用时 ${spec.elapsedText}` }),
      h("span", { text: `${spec.dateText} · 错误率 ${formatRate(spec.errorRate)}%` }),
    ]),
    h("div", { class: "result-footer", text: "拼写星球 · 用不同尺寸的手机，练出盲打硬功夫" }),
  ]);

  const saveButton = h("button", {
    class: "btn btn--primary",
    text: "保存成绩截图",
    attrs: { type: "button" },
  });

  saveButton.addEventListener("click", () => {
    saveButton.setAttribute("aria-busy", "true");
    void downloadResultCard(spec)
      .then(() => showToast("成绩截图已保存", "success"))
      .catch(() => showToast("截图生成失败，请重试", "warn"))
      .finally(() => saveButton.removeAttribute("aria-busy"));
  });

  const shareButton = h("button", {
    class: "btn btn--secondary",
    text: "分享成绩",
    attrs: { type: "button" },
  });

  shareButton.addEventListener("click", () => {
    shareButton.setAttribute("aria-busy", "true");
    void shareOrDownloadResultCard(spec)
      .then((outcome) => {
        if (outcome === "shared") showToast("分享成功", "success");
        else if (outcome === "downloaded") showToast("当前设备不支持分享，已改为保存图片", "info");
      })
      .catch(() => showToast("分享失败，请重试", "warn"))
      .finally(() => shareButton.removeAttribute("aria-busy"));
  });

  const replayButton = h("button", {
    class: "btn btn--ghost",
    text: "再玩一次",
    attrs: { type: "button" },
    on: { click: () => options.onReplay() },
  });

  const homeButton = h("button", {
    class: "btn btn--ghost",
    text: "回到首页",
    attrs: { type: "button" },
    on: { click: () => options.onHome() },
  });

  const sparkles = h("div", { class: "result-sparkles", attrs: { "aria-hidden": "true" } }, [
    h("span", { class: "spark spark--1", text: "✦" }),
    h("span", { class: "spark spark--2", text: "✦" }),
    h("span", { class: "spark spark--3", text: "✦" }),
  ]);

  return h("section", { class: "screen results-screen" }, [
    sparkles,
    h("div", { class: "results-inner" }, [
      card,
      h("div", { class: "result-actions" }, [
        saveButton,
        shareButton,
        replayButton,
        homeButton,
      ]),
    ]),
  ]);
}
