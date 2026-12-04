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

describe("article languages", () => {
  it("marks each part that isn't translated as English", async () => {
    serveArticles();
    const articles = await cmsSource("es").getArticles();
    expect(articles.map(({ title, languages }) => ({ title, languages }))).toEqual([
      { title: "Artículo", languages: { title: "es", description: "en", tags: "es" } },
      { title: "English only", languages: { title: "en", description: "en", tags: "en" } },
      { title: "Solo el título", languages: { title: "es", description: "en", tags: "en" } },
    ]);
  });

  it("checks the body of a single article, and counts empty rich text as untranslated", async () => {
    serveArticles();
    const translated = await cmsSource("es").getArticle("article-1");
    expect(translated?.languages.body).toBe("es");
    const titleOnly = await cmsSource("es").getArticle("article-3");
    // The emptied Spanish body is replaced by the English one, as its language says
    expect(JSON.stringify(titleOnly?.body)).toContain("The English body");
    expect(titleOnly?.languages).toEqual({
      title: "es",
      description: "en",
      tags: "en",
      body: "en",
    });
  });

  it("checks the same articles it shows", async () => {
    const fetchMock = serveArticles();
    await cmsSource("es").getArticle("article-1");
    const queries = fetchMock.mock.calls.map(([request]) => new URL(request.url).searchParams);
    // Two requests: the article, and what it has in Spanish (nothing else, since its body has text)
    expect(queries.map((query) => query.get("locale"))).toEqual(["es", "es"]);
    expect(queries.map((query) => query.get("where[slug][equals]"))).toEqual([
      "article-1",
      "article-1",
    ]);
  });

  it("doesn't check for translations in English", async () => {
    const fetchMock = serveArticles();
    const articles = await cmsSource("en").getArticles();
    expect(articles.map((a) => a.languages.title)).toEqual(["en", "en", "en"]);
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

/**
 * Article 1's title, tags and body are translated into Spanish (not its description); article 2
 * isn't translated; article 3 has a Spanish title and an emptied Spanish body. Without the
 * fallback, the CMS gives only what's translated; with it, English fills what's missing (like
 * Payload, not what's empty: article 3's body stays empty).
 */
function serveArticles() {
  const emptyBody = { root: { children: [{ type: "paragraph", children: [] }] } };
  const body = { root: { children: [{ type: "paragraph", children: [{ type: "text" }] }] } };
  const englishBody = {
    root: {
      children: [{ type: "paragraph", children: [{ type: "text", text: "The English body" }] }],
    },
  };
  const spanish = [
    { id: 1, title: "Artículo", tags: ["pruebas"], content: body },
    { id: 2 },
    { id: 3, title: "Solo el título", content: emptyBody },
  ];
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>((request) => {
    const params = new URL(request.url).searchParams;
    const slug = params.get("where[slug][equals]");
    const inSpanish = params.get("locale") === "es";
    const docs =
      params.get("fallback-locale") === "none"
        ? spanish
        : [
            { ...article(1, inSpanish ? "Artículo" : "Article"), content: body },
            { ...article(2, "English only"), content: englishBody },
            {
              ...article(3, inSpanish ? "Solo el título" : "Title only"),
              content: inSpanish ? emptyBody : englishBody,
            },
          ];
    return Promise.resolve(
      Response.json({ docs: docs.filter((doc) => !slug || `article-${doc.id}` === slug) }),
    );
  });
  stubFetch(fetchMock);
  return fetchMock;
}

function article(id: number, title: string) {
  return { id, slug: `article-${id}`, title, publishedAt: "2025-08-21T00:00:00.000Z" };
}
