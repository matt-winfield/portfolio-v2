import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      "cloudflare:workers": new URL("./src/test/cloudflareWorkers.stub.ts", import.meta.url)
        .pathname,
    },
  },
  plugins: [viteReact()],
  test: {
    include: ["src/**/*.test.{ts,tsx}", "vite/**/*.test.ts"],
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    coverage: { include: ["src/**/*.{ts,tsx}"] },
  },
});
