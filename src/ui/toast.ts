import { h } from "./dom";

let current: HTMLElement | null = null;

export function showToast(message: string, tone: "info" | "success" | "warn" = "info"): void {
  if (current !== null) current.remove();
  const node = h("div", {
    class: `toast toast--${tone}`,
    text: message,
    attrs: { role: "status", "aria-live": "polite" },
  });
  document.body.append(node);
  current = node;
  window.setTimeout(() => {
    node.classList.add("toast--out");
    window.setTimeout(() => {
      node.remove();
      if (current === node) current = null;
    }, 220);
  }, 2600);
}
