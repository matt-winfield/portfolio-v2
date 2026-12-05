import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import mdx from "@mdx-js/rollup";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { type Options, rehypePrettyCode } from "rehype-pretty-code";
import { defineConfig } from "vite";

import { technologyIcons } from "./vite/technologyIcons";

/** Code highlighting for the MDX content. CMS code blocks use the same options (highlight.server.ts). */
const prettyCodeOptions: Options = {};

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Keeps Shiki's full bundle out of the Worker (see the stub)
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
    // MDX bodies of the built-in content (src/features/content/mdxBodies.ts)
    {
      enforce: "pre",
      ...mdx({
        providerImportSource: "@mdx-js/react",
        rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]],
      }),
    },
    viteReact({ include: /\.(mdx|tsx?|jsx?)$/ }),
    // Every technology icon as its own static file (src/features/technologyIcon.tsx)
    technologyIcons(),
    // Compiles messages/*.json into src/paraglide, one module per message, so each page's chunks
    // only carry the messages it uses. Options: project.inlang/paraglide.config.ts
    paraglideVitePlugin({ project: "./project.inlang" }),
  ],
});
