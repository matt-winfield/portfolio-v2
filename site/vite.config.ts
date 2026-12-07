import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { technologyIcons } from "./vite/technologyIcons";

export default defineConfig({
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
  ],
});
