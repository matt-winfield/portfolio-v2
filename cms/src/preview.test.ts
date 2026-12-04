import { createHmac } from "node:crypto";

import type { PayloadRequest } from "payload";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { previewOn, previewSecretHeader, publishedOrPreview, signedPreviewLink } from "./preview";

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

describe("previewOn", () => {
  it("links to the document's page on the site", async () => {
    const link = await previewOn(() => "/about")({});
    expect(link).toMatch(/^https:\/\/site\.example\/preview\?path=%2Fabout&expires=\d+&signature=/);
  });

  it("gives no link without a page or without PREVIEW_SECRET", async () => {
    expect(await previewOn(() => null)({})).toBeNull();
    vi.stubEnv("PREVIEW_SECRET", "");
    expect(await previewOn(() => "/about")({})).toBeNull();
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
