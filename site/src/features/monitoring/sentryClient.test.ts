import type { AnyRouter } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sentry = vi.hoisted(() => ({
  init: vi.fn<(options: unknown) => void>(),
  tanstackRouterBrowserTracingIntegration: vi.fn<() => { name: string }>(() => ({
    name: "TanStackRouter",
  })),
  consoleLoggingIntegration: vi.fn<() => { name: string }>(() => ({ name: "ConsoleLogging" })),
}));
const sentryIntegration = vi.hoisted(() =>
  vi.fn<(options: unknown) => { name: string }>(() => ({ name: "posthog-js" })),
);
const config = vi.hoisted(() => ({ dsn: undefined as string | undefined }));

vi.mock("@sentry/tanstackstart-react", () => sentry);
vi.mock("posthog-js", () => ({ posthog: { sentryIntegration } }));
vi.mock("./config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./config")>()),
  get sentryDsn() {
    return config.dsn;
  },
}));

const { initSentryClient } = await import("./sentryClient");
const { encodePosthogPath } = await import("@/features/analytics/posthogPaths");

const router = {} as AnyRouter;

describe("initSentryClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    config.dsn = "https://key@o1.ingest.de.sentry.io/42";
  });

  it("does nothing without a DSN", () => {
    config.dsn = undefined;

    initSentryClient(router);

    expect(sentry.init).not.toHaveBeenCalled();
  });

  it("links errors to the PostHog replay of the session", () => {
    initSentryClient(router);

    const { integrations } = sentry.init.mock.calls[0]![0] as { integrations: { name: string }[] };
    expect(integrations.map(({ name }) => name)).toEqual([
      "TanStackRouter",
      "ConsoleLogging",
      "posthog-js",
    ]);
    expect(sentryIntegration).toHaveBeenCalledWith({
      organization: "winfield-tech",
      projectId: 42,
    });
  });

  it("sends events through the shared proxy, so ad blockers that block sentry.io don't drop them", () => {
    initSentryClient(router);

    const { tunnel } = sentry.init.mock.calls[0]![0] as { tunnel: string };
    expect(tunnel).toBe(encodePosthogPath("/k4r/sentry-envelope", "/k4r"));
  });
});
