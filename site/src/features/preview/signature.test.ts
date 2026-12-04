import { createHmac } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  isSitePath,
  isValidPreviewCookie,
  isValidPreviewLink,
  parsePreviewLink,
  previewCookieValue,
} from "./signature";

const secret = "test-secret";
const now = 1_000_000;

/** Signs a link the way the CMS does (cms/src/preview.ts), independently of the site's code */
function cmsSignature(path: string, expires: number, key = secret): string {
  return createHmac("sha256", key).update(`link:${path}:${expires}`).digest("base64url");
}

describe("isValidPreviewLink", () => {
  const path = "/blog/a-post";
  const expires = now + 60_000;

  it("accepts a link the CMS signed", async () => {
    const link = { path, expires, signature: cmsSignature(path, expires) };
    expect(await isValidPreviewLink(link, secret, now)).toBe(true);
  });

  it("rejects an expired link", async () => {
    const link = { path, expires: now, signature: cmsSignature(path, now) };
    expect(await isValidPreviewLink(link, secret, now)).toBe(false);
  });

  it("rejects a link signed with another secret", async () => {
    const link = { path, expires, signature: cmsSignature(path, expires, "other") };
    expect(await isValidPreviewLink(link, secret, now)).toBe(false);
  });

  it("rejects a link whose path or expiry was changed", async () => {
    const signature = cmsSignature(path, expires);
    expect(await isValidPreviewLink({ path: "/about", expires, signature }, secret, now)).toBe(
      false,
    );
    expect(await isValidPreviewLink({ path, expires: expires + 1, signature }, secret, now)).toBe(
      false,
    );
  });

  it("rejects a signed link to another site", async () => {
    const offSite = "//evil.example";
    const link = { path: offSite, expires, signature: cmsSignature(offSite, expires) };
    expect(await isValidPreviewLink(link, secret, now)).toBe(false);
  });

  it("rejects a signature that isn't base64url", async () => {
    expect(await isValidPreviewLink({ path, expires, signature: "%%%" }, secret, now)).toBe(false);
  });
});

describe("parsePreviewLink", () => {
  it("reads the link's query", () => {
    const params = new URLSearchParams({ path: "/about", expires: "5", signature: "abc" });
    expect(parsePreviewLink(params)).toEqual({ path: "/about", expires: 5, signature: "abc" });
  });

  it("is undefined when a part is missing", () => {
    expect(parsePreviewLink(new URLSearchParams({ path: "/about", expires: "5" }))).toBeUndefined();
    expect(
      parsePreviewLink(new URLSearchParams({ path: "/about", expires: "x", signature: "abc" })),
    ).toBeUndefined();
  });
});

describe("preview cookie", () => {
  it("is valid until it expires", async () => {
    const value = await previewCookieValue(secret, now + 1);
    expect(await isValidPreviewCookie(value, secret, now)).toBe(true);
    expect(await isValidPreviewCookie(value, secret, now + 1)).toBe(false);
  });

  it("rejects a cookie with a changed expiry, another secret's signature, or none", async () => {
    const value = await previewCookieValue(secret, now + 1);
    const [, signature] = value.split(".");
    expect(await isValidPreviewCookie(`${now + 99}.${signature}`, secret, now)).toBe(false);
    expect(await isValidPreviewCookie(value, "other", now)).toBe(false);
    expect(await isValidPreviewCookie(undefined, secret, now)).toBe(false);
    expect(await isValidPreviewCookie("", secret, now)).toBe(false);
  });

  it("doesn't accept a Preview link's signature as a cookie", async () => {
    const expires = now + 1;
    const linkSignature = cmsSignature("/", expires);
    expect(await isValidPreviewCookie(`${expires}.${linkSignature}`, secret, now)).toBe(false);
  });
});

describe("isSitePath", () => {
  it.each([
    ["/", true],
    ["/blog/a-post?x=1", true],
    ["//evil.example", false],
    ["/\\evil.example", false],
    ["/\t/evil.example", false],
    ["/\n/evil.example", false],
    ["https://evil.example", false],
    ["blog", false],
  ])("%s → %s", (path, expected) => {
    expect(isSitePath(path)).toBe(expected);
  });
});
