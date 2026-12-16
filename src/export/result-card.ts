import type { ResultCardSpec } from "../types";

const WIDTH = 1080;
const HEIGHT = 1560;
const INK = "#2b2b3c";
const FONT_STACK =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", ui-rounded, system-ui, sans-serif';

const STAT_STYLES = [
  { fill: "#d7f7e3", accent: "#2f9e63" },
  { fill: "#d9f0ff", accent: "#2f7fa8" },
  { fill: "#ffe0ea", accent: "#c4466c" },
  { fill: "#fff3c4", accent: "#b8860b" },
];

function roundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  lineWidth = 6,
): void {
  roundedPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  color = INK,
  align: CanvasTextAlign = "left",
): void {
  ctx.font = `${weight} ${size}px ${FONT_STACK}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

function star(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius);
  ctx.quadraticCurveTo(cx, cy, cx + radius, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + radius);
  ctx.quadraticCurveTo(cx, cy, cx - radius, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - radius);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function drawMascot(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number): void {
  ctx.save();
  ctx.translate(cx, cy + radius * 0.36);
  ctx.rotate(-0.18);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.32, radius * 0.38, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = radius * 0.12;
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();
  ctx.lineWidth = radius * 0.14;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.72, Math.PI * 1.08, Math.PI * 1.62);
  ctx.strokeStyle = "rgba(255, 253, 247, 0.7)";
  ctx.lineWidth = radius * 0.14;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.lineCap = "butt";

  const eyeR = radius * 0.15;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - radius * 0.34, cy - radius * 0.05, eyeR, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.34, cy - radius * 0.05, eyeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fffdf7";
  ctx.beginPath();
  ctx.arc(cx - radius * 0.39, cy - radius * 0.1, eyeR * 0.32, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.29, cy - radius * 0.1, eyeR * 0.32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 143, 177, 0.7)";
  ctx.beginPath();
  ctx.arc(cx - radius * 0.58, cy + radius * 0.22, radius * 0.16, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.58, cy + radius * 0.22, radius * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.18, radius * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = radius * 0.12;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.lineCap = "butt";
}

function drawBackground(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#c9f0ff");
  gradient.addColorStop(0.55, "#e6fbf0");
  gradient.addColorStop(1, "#fff6df");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#a9e5ff";
  ctx.beginPath();
  ctx.arc(60, 120, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(1010, 1450, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  star(ctx, 990, 120, 22, "#ff8a5c");
  star(ctx, 120, 1480, 18, "#58c7f3");
  star(ctx, 940, 1010, 14, "#ff8fb1");
}

export function renderResultCard(spec: ResultCardSpec): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("无法创建画布");

  drawBackground(ctx);

  const cardX = 60;
  const cardY = 100;
  const cardW = WIDTH - cardX * 2;
  const cardH = HEIGHT - cardY - 90;

  roundedPath(ctx, cardX + 16, cardY + 16, cardW, cardH, 48);
  ctx.fillStyle = "rgba(43, 43, 60, 0.16)";
  ctx.fill();

  box(ctx, cardX, cardY, cardW, cardH, 48, "#fffdf7", 8);

  drawMascot(ctx, cardX + 92, cardY + 118, 56);
  label(ctx, "拼写星球", cardX + 172, cardY + 110, 50, 800);
  label(ctx, "手机拼音盲打训练场", cardX + 172, cardY + 152, 26, 500, "#6b6b7b");

  const pillW = 230;
  const pillX = cardX + cardW - pillW - 40;
  box(ctx, pillX, cardY + 84, pillW, 58, 29, "#ffd166", 5);
  label(ctx, spec.modeLabel, pillX + pillW / 2, cardY + 122, 28, 800, INK, "center");

  label(ctx, spec.headline, cardX + 48, cardY + 300, 58, 800);
  label(ctx, spec.subline, cardX + 48, cardY + 348, 25, 500, "#6b6b7b");

  ctx.save();
  ctx.setLineDash([10, 12]);
  ctx.strokeStyle = "rgba(43, 43, 60, 0.18)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cardX + 48, cardY + 386);
  ctx.lineTo(cardX + cardW - 48, cardY + 386);
  ctx.stroke();
  ctx.restore();

  const gridX = cardX + 48;
  const gridY = cardY + 424;
  const gap = 28;
  const boxW = (cardW - 96 - gap) / 2;
  const boxH = 178;

  spec.stats.slice(0, 4).forEach((stat, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = gridX + col * (boxW + gap);
    const y = gridY + row * (boxH + gap);
    const style = STAT_STYLES[index % STAT_STYLES.length] ?? STAT_STYLES[0];
    if (style === undefined) return;

    roundedPath(ctx, x + 6, y + 6, boxW, boxH, 30);
    ctx.fillStyle = "rgba(43, 43, 60, 0.12)";
    ctx.fill();
    box(ctx, x, y, boxW, boxH, 30, style.fill, 5);

    label(ctx, stat.label, x + 30, y + 52, 25, 700, "#55556a");
    ctx.font = `800 74px ${FONT_STACK}`;
    const valueWidth = ctx.measureText(stat.value).width;
    label(ctx, stat.value, x + 30, y + 134, 74, 800, INK);
    if (stat.hint !== undefined) {
      label(ctx, stat.hint, x + 30 + valueWidth + 12, y + 132, 22, 600, style.accent);
    }
  });

  const barY = gridY + boxH * 2 + gap + 36;
  const barH = 112;
  box(ctx, gridX, barY, cardW - 96, barH, 32, "#eef7ff", 5);
  label(ctx, "用时", gridX + 34, barY + 46, 24, 700, "#55556a");
  label(ctx, spec.elapsedText, gridX + 34, barY + 90, 44, 800);
  label(ctx, `${spec.dateText} · 错误率 ${formatRate(spec.errorRate)}%`, gridX + cardW - 130, barY + 66, 24, 600, "#6b6b7b", "right");

  const keyY = barY + barH + 26;
  const keyW = cardW - 96;
  const keyH = 292;
  box(ctx, gridX, keyY, keyW, keyH, 32, "#fff7fb", 5);
  label(ctx, "易错键位 Top5", gridX + 34, keyY + 52, 27, 800);
  label(ctx, "应打 → 实际", gridX + keyW - 34, keyY + 50, 22, 600, "#8a8a99", "right");

  if (spec.keyErrors.length === 0) {
    label(ctx, "本局零失误，键位很稳！", gridX + keyW / 2, keyY + 168, 34, 800, "#6b6b7b", "center");
  } else {
    spec.keyErrors.slice(0, 5).forEach((stat, index) => {
      const rowTop = keyY + 76 + index * 40;
      label(ctx, String(index + 1), gridX + 46, rowTop + 26, 20, 800, "#9a9aab", "center");
      box(ctx, gridX + 72, rowTop, 42, 32, 10, "#e6fbf0", 3);
      label(ctx, stat.expected, gridX + 93, rowTop + 24, 22, 800, INK, "center");
      label(ctx, "→", gridX + 132, rowTop + 24, 22, 700, "#8a8a99", "center");
      box(ctx, gridX + 150, rowTop, 42, 32, 10, "#ffe0ea", 3);
      label(ctx, stat.typed, gridX + 171, rowTop + 24, 22, 800, "#c4466c", "center");
      label(ctx, `${stat.count} 次`, gridX + keyW - 34, rowTop + 24, 22, 700, "#55556a", "right");
    });
  }

  label(
    ctx,
    "拼写星球 · 用不同尺寸的手机，练出盲打硬功夫",
    WIDTH / 2,
    cardY + cardH - 46,
    24,
    600,
    "#8a8a99",
    "center",
  );

  return canvas;
}

function formatRate(rate: number): string {
  return Number.isInteger(rate) ? String(rate) : rate.toFixed(1);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) reject(new Error("图片生成失败"));
      else resolve(blob);
    }, "image/png");
  });
}

export function resultFileName(): string {
  const now = new Date();
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `typeworld-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(
    now.getHours(),
  )}${pad(now.getMinutes())}.png`;
}

export async function downloadResultCard(spec: ResultCardSpec): Promise<void> {
  const canvas = renderResultCard(spec);
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = resultFileName();
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export type ShareOutcome = "shared" | "downloaded" | "cancelled";

export async function shareOrDownloadResultCard(spec: ResultCardSpec): Promise<ShareOutcome> {
  const canvas = renderResultCard(spec);
  const blob = await canvasToBlob(canvas);
  const file = new File([blob], resultFileName(), { type: "image/png" });
  const navigatorWithShare = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };

  if (
    typeof navigator.share === "function" &&
    typeof navigatorWithShare.canShare === "function" &&
    navigatorWithShare.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: "拼写星球成绩单",
        text: "看看我这轮拼音盲打的成绩！",
      });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
      await downloadResultCard(spec);
      return "downloaded";
    }
  }

  await downloadResultCard(spec);
  return "downloaded";
}
