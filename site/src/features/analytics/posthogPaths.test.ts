import { describe, expect, it } from "vitest";

import { decodePosthogPath, encodePosthogPath } from "./posthogPaths";

const paths = [
  "/i/v0/e/",
  "/e/",
  "/s/",
  "/flags/",
  "/array/phc_Bqs0AaEVFhy17YJL7TTcuHQbdQGZxRNc4VFV3YUBcMk/config",
  "/static/1.456.5/surveys.js",
];

describe("encodePosthogPath", () => {
  it.each(paths)("hides %s in one segment after the prefix", (path) => {
    const encoded = encodePosthogPath(`/k4r${path}`);
    expect(encoded).toMatch(/^\/k4r\/[\w-]+$/);
    expect(encoded).not.toContain(path);
  });

  it("encodes a path the same way every time", () => {
    expect(encodePosthogPath("/k4r/i/v0/e/")).toBe(encodePosthogPath("/k4r/i/v0/e/"));
  });

  it("leaves paths outside the proxy alone", () => {
    expect(encodePosthogPath("/i/v0/e/")).toBe("/i/v0/e/");
  });
});

describe("decodePosthogPath", () => {
  it.each(paths)("decodes %s back to the PostHog path", (path) => {
    const encoded = encodePosthogPath(`/k4r${path}`).slice("/k4r".length);
    expect(decodePosthogPath(encoded)).toBe(path);
  });

  it("passes plain PostHog paths through", () => {
    expect(decodePosthogPath("/e/")).toBe("/e/");
    expect(decodePosthogPath("/static/1.456.5/surveys.js")).toBe("/static/1.456.5/surveys.js");
    expect(decodePosthogPath("/flags")).toBe("/flags");
    expect(decodePosthogPath("/")).toBe("/");
  });
});
