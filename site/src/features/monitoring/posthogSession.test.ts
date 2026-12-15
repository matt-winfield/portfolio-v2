import { beforeEach, describe, expect, it, vi } from "vitest";

const scope = vi.hoisted(() => ({
  setAttributes: vi.fn<(attributes: Record<string, string>) => void>(),
  setTag: vi.fn<(key: string, value: string) => void>(),
}));

vi.mock("@sentry/tanstackstart-react", () => ({ getIsolationScope: () => scope }));

const { tagPosthogSession } = await import("./posthogSession");

const sessionId = "019b2f3c-7d1e-7a42-9c0f-3e5b8a1d2c4f";

describe("tagPosthogSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("puts the PostHog session on the request's Sentry logs and errors", () => {
    tagPosthogSession(sessionId);

    expect(scope.setAttributes).toHaveBeenCalledWith({ "posthog.session_id": sessionId });
    expect(scope.setTag).toHaveBeenCalledWith("posthog.session_id", sessionId);
  });

  it("adds nothing without a session", () => {
    tagPosthogSession(null);

    expect(scope.setAttributes).not.toHaveBeenCalled();
  });

  it("ignores a header that isn't a session ID", () => {
    tagPosthogSession("x".repeat(500));

    expect(scope.setAttributes).not.toHaveBeenCalled();
  });
});
