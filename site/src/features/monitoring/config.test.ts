import { describe, expect, it } from "vitest";

import { sentryProjectId } from "./config";

describe("sentryProjectId", () => {
  it("reads the project ID from the end of a DSN", () => {
    expect(sentryProjectId("https://key@o1.ingest.de.sentry.io/4510000000000001")).toBe(
      4510000000000001,
    );
  });

  it("is undefined for a DSN without one", () => {
    expect(sentryProjectId("https://key@o1.ingest.sentry.io/")).toBeUndefined();
  });
});
