import { createHmac } from "node:crypto";

import type { PayloadRequest } from "payload";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { previewSecretHeader, previewsOn, publishedOrPreview, signedPreviewLink } from "./preview";

const secret = "test-secret";

beforeEach(() => {
  vi.stubEnv("PREVIEW_SECRET", secret);
  vi.stubEnv("SITE_ORIGIN", "https://site.example");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("signedPreviewLink", () => {
  it("signs the path and expiry the way the site checks them", async () => {
    const link = new URL(await signedPreviewLink("https://site.example", "/blog/a b", secret, 42));

    expect(link.origin + link.pathname).toBe("https://site.example/preview");
    expect(link.searchParams.get("path")).toBe("/blog/a b");
    expect(link.searchParams.get("expires")).toBe("42");
    const expected = createHmac("sha256", secret).update("link:/blog/a b:42").digest("base64url");
    expect(link.searchParams.get("signature")).toBe(expected);
  });
});

describe("previewsOn", () => {
  const { preview, livePreview } = previewsOn(() => "/about");
  const livePreviewUrl = (data: Record<string, unknown>) =>
    typeof livePreview.url === "function"
      ? livePreview.url({ data } as Parameters<typeof livePreview.url>[0])
      : livePreview.url;

  afterEach(() => {
    vi.useRealTimers();
  });

  it("links to the document's page on the site, for Preview and Live Preview", async () => {
    const link = await preview({});
    expect(link).toMatch(/^https:\/\/site\.example\/preview\?path=%2Fabout&expires=\d+&signature=/);
    expect(await livePreviewUrl({})).toBe(link);
  });

  it("keeps the same link for the hour, so Live Preview doesn't reload on each save", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T10:05:00Z"));
    const first = await preview({});
    vi.setSystemTime(new Date("2026-12-04T10:55:00Z"));
    expect(await preview({})).toBe(first);

    const expires = Number(new URL(first ?? "").searchParams.get("expires"));
    expect(new Date(expires).toISOString()).toBe("2026-12-04T15:00:00.000Z");
  });

  it("shows the page in the language being edited", async () => {
    const link = new URL((await preview({}, { locale: "es" })) ?? "");
    expect(link.searchParams.get("locale")).toBe("es");
    const live = new URL(
      (await (typeof livePreview.url === "function"
        ? livePreview.url({ data: {}, locale: { code: "es" } } as Parameters<
            typeof livePreview.url
          >[0])
        : livePreview.url)) ?? "",
    );
    expect(live.searchParams.get("locale")).toBe("es");
  });

  it("gives no link without a page or without PREVIEW_SECRET", async () => {
    expect(await previewsOn(() => null).preview({})).toBeNull();
    vi.stubEnv("PREVIEW_SECRET", "");
    expect(await preview({})).toBeNull();
  });
});

describe("publishedOrPreview", () => {
  const publishedOnly = { _status: { equals: "published" } };

  it("gives visitors published content only", () => {
    expect(read({})).toEqual(publishedOnly);
  });

  it("gives visitors nothing when they ask for drafts", () => {
    expect(read({}, undefined, { draft: "true" })).toEqual({ id: { exists: false } });
  });

  it("gives editors drafts", () => {
    expect(read({}, { id: 1 })).toBe(true);
  });

  it("gives drafts to the site's previews, which send the secret", () => {
    expect(read({ [previewSecretHeader]: secret })).toBe(true);
  });

  it("gives published content only for a wrong secret, or when there's no secret set", () => {
    expect(read({ [previewSecretHeader]: "wrong" })).toEqual(publishedOnly);
    vi.stubEnv("PREVIEW_SECRET", "");
    expect(read({ [previewSecretHeader]: "" })).toEqual(publishedOnly);
  });
});

function read(headers: Record<string, string>, user?: object, query: object = {}) {
  return publishedOrPreview({
    req: { headers: new Headers(headers), user, query } as unknown as PayloadRequest,
  });
}
