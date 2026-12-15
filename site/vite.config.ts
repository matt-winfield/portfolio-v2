import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { technologyIcons } from "./vite/technologyIcons";

export default defineConfig({
  // Source maps for Sentry, not linked from the files. The Worker's go to Cloudflare
  // (upload_source_maps in wrangler.jsonc); the browser's to Sentry, below
  build: { sourcemap: "hidden" },
  resolve: {
    tsconfigPaths: true,
    // Keeps Shiki's full bundle out of the Worker (see the stub; highlight.server.ts)
    alias: [
      {
        find: /^shiki$/,
        replacement: fileURLToPath(new URL("./src/features/content/shikiStub.ts", import.meta.url)),
      },
    ],
  },
  plugins: [
    // Runs the app in workerd (dev) and builds the Worker; must come before tanstackStart()
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    viteReact(),
    // Every technology icon as its own static file (src/features/technologyIcon.tsx)
    technologyIcons(),
    // Compiles messages/*.json into src/paraglide, one module per message, so each page's chunks
    // only carry the messages it uses. Options: project.inlang/paraglide.config.ts
    paraglideVitePlugin({ project: "./project.inlang" }),
    // Last: uploads the build's source maps to Sentry, so stack traces are readable, then deletes
    // them. Only in CI, which has the organization token (SENTRY_AUTH_TOKEN) for uploads
    sentryVitePlugin({
      org: "winfield-tech",
      project: "portfolio-site",
      authToken: process.env.SENTRY_AUTH_TOKEN,
      disable: !process.env.SENTRY_AUTH_TOKEN,
      sourcemaps: { filesToDeleteAfterUpload: ["**/*.map"] },
      telemetry: false,
    }),
  ],
});
