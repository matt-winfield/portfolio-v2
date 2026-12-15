import { describe, expect, it } from "vitest";

import { encodePosthogPath } from "./posthogPaths";

describe("encodePosthogPath", () => {
  it("encodes a path the way the shared proxy decodes it", () => {
    // The token the proxy's own tests decode back to /flags/ (infrastructure posthog-proxy/)
    expect(encodePosthogPath("/k4r/flags/", "/k4r")).toBe("/k4r/QgcYFUoERg");
  });

  it("encodes a path the same way every time", () => {
    expect(encodePosthogPath("/k4r/i/v0/e/", "/k4r")).toBe(
      encodePosthogPath("/k4r/i/v0/e/", "/k4r"),
    );
  });

  it("leaves paths outside the proxy alone", () => {
    expect(encodePosthogPath("/i/v0/e/", "/k4r")).toBe("/i/v0/e/");
  });
});
