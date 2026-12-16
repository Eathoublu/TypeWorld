function normalizeBase(value: string): string {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "/") return "/";
  if (trimmed === "." || trimmed === "./" || trimmed === "relative") return "./";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export const APP_BASE = normalizeBase(import.meta.env.BASE_URL || "/");

function joinBase(base: string, path: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path)) return path;
  const clean = path.replace(/^\/+/, "");
  return clean.length === 0 ? base : `${base}${clean}`;
}

export function withBase(path = ""): string {
  return joinBase(APP_BASE, path);
}
