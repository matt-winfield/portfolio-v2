import { afterEach, describe, expect, it, vi } from "vitest";

import { cmsPreviewSource, cmsSource } from "./cmsSource.server";

/** Serves Site settings: `published` normally, `draft` for draft reads */
function serveSiteSettings(published: string | null, draft: string | null) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>((request) => {
    const isDraft = new URL(request.url).searchParams.get("draft") === "true";
    const startOfCareer = isDraft ? draft : published;
    return Promise.resolve(Response.json({ startOfCareer }));
  });
  vi.stubGlobal("fetch", fetchMock);
  // An empty Workers cache
  vi.stubGlobal("caches", {
    open: () =>
      Promise.resolve({
        match: () => Promise.resolve(undefined),
        put: vi.fn<() => Promise<void>>(),
      }),
  });
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getStartOfCareer", () => {
  it("gives the published value, once, even when it's empty", async () => {
    const fetchMock = serveSiteSettings(null, null);
    expect(await cmsSource.getStartOfCareer()).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives a draft's value in preview", async () => {
    serveSiteSettings("2018-09-03", "2017-07-03");
    expect(await cmsPreviewSource.getStartOfCareer()).toBe("2017-07-03");
  });

  it("falls back to the published value when the draft has none", async () => {
    serveSiteSettings("2018-09-03", null);
    expect(await cmsPreviewSource.getStartOfCareer()).toBe("2018-09-03");
  });
});
