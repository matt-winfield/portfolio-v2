// @vitest-environment node
import { warnAboutMissingFlags } from "./flags.server";

describe("warnAboutMissingFlags", () => {
  it("warns when PostHog leaves out a flag the site uses", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(warnAboutMissingFlags({})).toEqual(["cms-content"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("cms-content"));
    warn.mockRestore();
  });

  it("is quiet when the flag is there, on or off", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(warnAboutMissingFlags({ "cms-content": false })).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
