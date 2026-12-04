import { defineConfig } from "@inlang/paraglide-js";

/**
 * Paraglide's compiler options, shared by the Vite plugin (vite.config.ts) and the CLI
 * (`pnpm paraglide`, which typecheck runs first). See src/features/i18n/README.md.
 */
export default defineConfig({
  outdir: "./src/paraglide",
  // In preview mode, the language being edited in the CMS (custom-preview, server.ts); else the
  // visitor's choice (the language menu sets the cookie); else their browser's languages
  // (Accept-Language on the server, navigator.languages in the browser); else English. No
  // language in the URL.
  strategy: ["custom-preview", "cookie", "preferredLanguage", "baseLocale"],
  cookieName: "locale",
  cookieSameSite: "lax",
  cookieSecure: true,
  emitTsDeclarations: true,
  emitReadme: false,
  isDevelopment: "import.meta.env.DEV",
});
