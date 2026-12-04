import { afterEach, describe, expect, it, vi } from "vitest";

import { cmsPreviewSource, cmsSource } from "./cmsSource.server";

/** Serves Site settings: `published` normally, `draft` for draft reads */
function serveSiteSettings(published: string | null, draft: string | null) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>((request) => {
    const isDraft = new URL(request.url).searchParams.get("draft") === "true";
    const startOfCareer = isDraft ? draft : published;
    return Promise.resolve(Response.json({ startOfCareer }));
  });
  stubFetch(fetchMock);
  return fetchMock;
}

/** Serves requests with `fetchMock`, through an empty Workers cache */
function stubFetch(fetchMock: (request: Request) => Promise<Response>) {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("caches", {
    open: () =>
      Promise.resolve({
        match: () => Promise.resolve(undefined),
        put: vi.fn<() => Promise<void>>(),
      }),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("article language", () => {
  it("marks articles that aren't translated as English", async () => {
    serveArticles();
    const articles = await cmsSource("es").getArticles();
    expect(articles.map(({ title, language }) => ({ title, language }))).toEqual([
      { title: "Artículo", language: "es" },
      { title: "English only", language: "en" },
    ]);
  });

  it("asks for the language the page is in", async () => {
    const fetchMock = serveArticles();
    await cmsSource("es").getArticles();
    const locales = fetchMock.mock.calls.map(([request]) =>
      new URL(request.url).searchParams.get("locale"),
    );
    expect(locales).toEqual(["es", "es"]);
  });

  it("doesn't check for translations in English", async () => {
    const fetchMock = serveArticles();
    const articles = await cmsSource("en").getArticles();
    expect(articles.map((a) => a.language)).toEqual(["en", "en"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("getStartOfCareer", () => {
  it("gives the published value, once, even when it's empty", async () => {
    const fetchMock = serveSiteSettings(null, null);
    expect(await cmsSource("en").getStartOfCareer()).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives a draft's value in preview", async () => {
    serveSiteSettings("2018-09-03", "2017-07-03");
    expect(await cmsPreviewSource("en").getStartOfCareer()).toBe("2017-07-03");
  });

  it("falls back to the published value when the draft has none", async () => {
    serveSiteSettings("2018-09-03", null);
    expect(await cmsPreviewSource("en").getStartOfCareer()).toBe("2018-09-03");
  });
});

/** Article 1 is translated into Spanish; article 2 isn't, so the CMS gives its English */
function serveArticles() {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>((request) => {
    const params = new URL(request.url).searchParams;
    const spanish = params.get("locale") === "es";
    const docs =
      params.get("fallback-locale") === "none"
        ? [{ id: 1, title: "Artículo" }, { id: 2 }]
        : [article(1, spanish ? "Artículo" : "Article"), article(2, "English only")];
    return Promise.resolve(Response.json({ docs }));
  });
  stubFetch(fetchMock);
  return fetchMock;
}

function article(id: number, title: string) {
  return { id, slug: `article-${id}`, title, publishedAt: "2025-08-21T00:00:00.000Z" };
}
