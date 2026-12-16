import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, type Plugin } from "vite";

function normalizeBase(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  if (trimmed === "" || trimmed === "/") return "/";
  if (trimmed === "." || trimmed === "./" || trimmed === "relative") return "./";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function trailingSlashRedirect(base: string): Plugin | null {
  if (base === "/" || base === "./") return null;
  const bare = base.replace(/\/+$/, "");
  if (bare === "") return null;

  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void): void => {
    const url = req.url ?? "/";
    const queryIndex = url.indexOf("?");
    const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
    const search = queryIndex === -1 ? "" : url.slice(queryIndex);
    if (pathname === bare) {
      res.statusCode = 302;
      res.setHeader("Location", `${base}${search}`);
      res.end();
      return;
    }
    next();
  };

  return {
    name: "typeworld-trailing-slash-redirect",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const base = normalizeBase(env.VITE_BASE_PATH ?? env.BASE_PATH);
  const redirect = trailingSlashRedirect(base);

  return {
    base,
    plugins: redirect === null ? [] : [redirect],
    server: {
      host: "0.0.0.0",
    },
    preview: {
      host: "0.0.0.0",
    },
  };
});
