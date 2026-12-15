import { describe, expect, it, vi } from "vitest";

const captureException = vi.hoisted(() => vi.fn<(error: unknown) => void>());
vi.mock("@sentry/tanstackstart-react", () => ({ captureException }));
vi.mock("./features/monitoring/sentryClient", () => ({ initSentryClient: vi.fn<() => void>() }));

const { getRouter } = await import("./router");

describe("getRouter", () => {
  it("reports errors that a route's error page catches to Sentry", () => {
    const error = new Error("loader failed");

    getRouter().options.defaultOnCatch?.(error, { componentStack: "" });

    expect(captureException).toHaveBeenCalledWith(error);
  });
});
