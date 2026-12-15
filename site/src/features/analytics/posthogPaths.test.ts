import { describe, expect, it } from "vitest";

import { aliasPosthogPath, unaliasPosthogPath } from "./posthogPaths";

describe("aliasPosthogPath", () => {
  it("swaps a blocked PostHog path for its alias", () => {
    expect(aliasPosthogPath("/k4r/i/v0/e/")).toBe("/k4r/m2/e/");
  });

  it("leaves other PostHog paths alone", () => {
    expect(aliasPosthogPath("/k4r/e/")).toBe("/k4r/e/");
    expect(aliasPosthogPath("/k4r/s/")).toBe("/k4r/s/");
  });

  it("leaves paths outside the proxy alone", () => {
    expect(aliasPosthogPath("/i/v0/e/")).toBe("/i/v0/e/");
  });
});

describe("unaliasPosthogPath", () => {
  it("maps an alias back to the PostHog path", () => {
    expect(unaliasPosthogPath("/m2/e/")).toBe("/i/v0/e/");
  });

  it("round-trips with aliasPosthogPath", () => {
    const aliased = aliasPosthogPath("/k4r/i/v0/e/").slice("/k4r".length);
    expect(unaliasPosthogPath(aliased)).toBe("/i/v0/e/");
  });

  it("leaves other paths alone", () => {
    expect(unaliasPosthogPath("/e/")).toBe("/e/");
    expect(unaliasPosthogPath("/static/1.456.5/surveys.js")).toBe("/static/1.456.5/surveys.js");
  });
});
