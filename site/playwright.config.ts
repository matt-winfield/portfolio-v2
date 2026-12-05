import { defineConfig, devices } from "@playwright/test";

/**
 * Every test runs twice: against the site with the `cms-content` flag forced off (built-in
 * content) and forced on (content from a mock CMS serving recorded fixtures, e2e/cms-mock).
 * FLAG_OVERRIDES replaces PostHog, so no test depends on PostHog or the deployed CMS.
 */
const mockCmsUrl = "http://localhost:3101";

/** Lets each server stop itself if this run is killed before it can stop them (see the script) */
const untilPlaywrightExits = "node e2e/serve-while-playwright-runs.mjs";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "html",
  use: {
    trace: "on-first-retry",
    ...devices["Desktop Chrome"],
  },
  projects: [
    { name: "flag-off", use: { baseURL: "http://localhost:3000" } },
    { name: "flag-on", use: { baseURL: "http://localhost:3001" } },
  ],
  webServer: [
    {
      command: `${untilPlaywrightExits} node e2e/cms-mock/server.mjs`,
      url: mockCmsUrl,
      env: { PLAYWRIGHT_PID: String(process.pid) },
      reuseExistingServer: !process.env.CI,
    },
    // The built Worker in workerd, once per flag state: the e2e-* environments in wrangler.jsonc
    // set FLAG_OVERRIDES (so PostHog isn't called) and point CMS_URL at the mock CMS
    serveBuild("e2e-flag-off", 3000),
    serveBuild("e2e-flag-on", 3001),
  ],
});

/**
 * Builds the site for a wrangler environment and serves the built Worker with `wrangler dev`
 * (workerd). Not `vite preview`: Vite allows one preview server per project, and this needs two.
 * The build copies site/.dev.vars into its output, where it would replace the environment's vars
 * (FLAG_OVERRIDES, PREVIEW_SECRET), so it's removed: tests run the same whatever it holds.
 */
function serveBuild(environment: string, port: number) {
  const outDir = `dist-${environment}`;
  return {
    command: `CLOUDFLARE_ENV=${environment} vite build --outDir ${outDir} && rm -f ${outDir}/server/.dev.vars && ${untilPlaywrightExits} wrangler dev --config ${outDir}/server/wrangler.json --port ${port} --inspector-port ${port + 6000}`,
    url: `http://localhost:${port}`,
    env: { PLAYWRIGHT_PID: String(process.pid) },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  };
}
