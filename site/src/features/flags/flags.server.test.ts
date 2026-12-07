// @vitest-environment node
import { evaluateFlags, warnAboutMissingFlags } from "./flags.server";

// There are no flags at the moment (config.ts)

describe("evaluateFlags", () => {
  it("doesn't ask PostHog when there are no flags", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await evaluateFlags("someone", [])).toEqual({});
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockRestore();
  });
});

describe("warnAboutMissingFlags", () => {
  it("only warns about flags the site uses", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(warnAboutMissingFlags({ "unknown-flag": true })).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
