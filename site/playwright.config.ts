import { defineConfig, devices } from "@playwright/test";

/**
 * Every test runs twice: against the site with the `cms-content` flag forced off (hardcoded
 * content) and forced on (content from a mock CMS serving recorded fixtures, e2e/cms-mock).
 * FLAG_OVERRIDES replaces PostHog, so no test depends on PostHog or the deployed CMS.
 */
const mockCmsUrl = "http://localhost:3101";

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
      command: "node e2e/cms-mock/server.mjs",
      url: mockCmsUrl,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm dev --port 3000 --strictPort",
      url: "http://localhost:3000",
      reuseExistingServer: !process.env.CI,
      env: flagEnv("false"),
    },
    {
      command: "pnpm dev --port 3001 --strictPort",
      url: "http://localhost:3001",
      reuseExistingServer: !process.env.CI,
      env: flagEnv("true"),
    },
  ],
});

function flagEnv(cmsContent: "true" | "false"): Record<string, string> {
  return {
    CMS_URL: mockCmsUrl,
    FLAG_OVERRIDES: `cms-content=${cmsContent}`,
    ALLOW_FLAG_OVERRIDES: "1",
  };
}
