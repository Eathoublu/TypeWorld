import type { ResultCardSpec } from "../types";
import { errorRate, formatDuration, topKeyErrors, type SessionState } from "./session";

function headline(state: SessionState, rate: number): string {
  if (state.finishReason === "errors" && state.metrics.correctLetters < 15) {
    return "慢一点，先求准再求快";
  }
  if (state.metrics.correctLetters === 0) {
    return "第一键永远最难，再来！";
  }
  if (rate === 0) return "零失误，手感火热！";
  if (rate < 5) return "稳得就像老手！";
  if (rate < 12) return "节奏不错，再稳一点！";
  return "手感正在长出来！";
}

function formatRate(rate: number): string {
  return Number.isInteger(rate) ? String(rate) : rate.toFixed(1);
}

export function buildResultSpec(state: SessionState): ResultCardSpec {
  const rate = errorRate(state);
  const elapsed = (state.endedAt ?? state.startedAt) - state.startedAt;
  const elapsedText = formatDuration(Math.max(0, elapsed));
  const modeLabel = state.mode === "cicada" ? "蝉模式" : "经典模式";
  const modeEmoji = state.mode === "cicada" ? "🌿" : "🎯";
  const finishText =
    state.finishReason === "time"
      ? `${formatDuration(state.config.durationMs)} 不间断`
      : `${state.config.errorLimit} 次失误结束`;

  return {
    modeLabel,
    modeEmoji,
    headline: headline(state, rate),
    subline: `${modeLabel} · ${finishText} · 用时 ${elapsedText}`,
    stats: [
      { label: "正确字母", value: String(state.metrics.correctLetters), hint: "个" },
      { label: "完成词数", value: String(state.metrics.completedWords), hint: "词" },
      { label: "失误次数", value: String(state.metrics.errors), hint: "次" },
      { label: "错误率", value: `${formatRate(rate)}%`, hint: "失误 / 总落键" },
    ],
    keyErrors: topKeyErrors(state),
    errorRate: rate,
    dateText: new Date().toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }),
    elapsedText,
  };
}
