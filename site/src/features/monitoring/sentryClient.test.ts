import type { Log } from "@sentry/tanstackstart-react";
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
const posthogState = vi.hoisted(() => ({
  __loaded: true,
  optedOut: false,
  sessionId: "01a27fd2-c8ce-7c12-8f34-9f466ced8f20",
}));
vi.mock("posthog-js", () => ({
  posthog: {
    sentryIntegration,
    get __loaded() {
      return posthogState.__loaded;
    },
    has_opted_out_capturing: () => posthogState.optedOut,
    get_session_id: () => posthogState.sessionId,
  },
}));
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
    posthogState.__loaded = true;
    posthogState.optedOut = false;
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

  describe("logs", () => {
    it("carry the PostHog session ID, so each log links to the replay of its session", () => {
      expect(sendLog()?.attributes).toEqual({
        existing: "kept",
        "posthog.session_id": "01a27fd2-c8ce-7c12-8f34-9f466ced8f20",
      });
    });

    it("carry no session ID before PostHog has started", () => {
      posthogState.__loaded = false;

      expect(sendLog()?.attributes).toEqual({ existing: "kept" });
    });

    it("carry no session ID when analytics is off, as there's no replay to link to", () => {
      posthogState.optedOut = true;

      expect(sendLog()?.attributes).toEqual({ existing: "kept" });
    });
  });
});

function sendLog() {
  initSentryClient(router);
  const { beforeSendLog } = sentry.init.mock.calls[0]![0] as {
    beforeSendLog: (log: Log) => Log | null;
  };
  return beforeSendLog({
    level: "warn",
    message: "Something happened",
    attributes: { existing: "kept" },
  });
}
