/**
 * Signatures for draft previews, made with PREVIEW_SECRET, which the site and the CMS share.
 *
 * - The CMS's Preview button links to /preview with a signed path and expiry (cms/src/preview.ts
 *   makes the link; the formats must match). The site checks it before turning preview mode on.
 * - Preview mode is a cookie holding its own expiry and signature, checked on every request.
 */

/** The header the site sends PREVIEW_SECRET in to read drafts (cms/src/preview.ts) */
export const previewSecretHeader = "x-preview-secret";

/** How long preview mode lasts once a Preview link is opened */
export const previewSessionSeconds = 4 * 60 * 60;

export interface PreviewLink {
  path: string;
  expires: number;
  signature: string;
}

/** The link's query, if it has every part. */
export function parsePreviewLink(params: URLSearchParams): PreviewLink | undefined {
  const path = params.get("path");
  const expires = Number(params.get("expires"));
  const signature = params.get("signature");
  return path && signature && Number.isFinite(expires) ? { path, expires, signature } : undefined;
}

/** True when the CMS signed this link and it hasn't expired. */
export async function isValidPreviewLink(
  link: PreviewLink,
  secret: string,
  now = Date.now(),
): Promise<boolean> {
  return (
    link.expires > now &&
    isSitePath(link.path) &&
    (await verify(secret, `link:${link.path}:${link.expires}`, link.signature))
  );
}

/** The preview cookie's value: when preview mode ends (ms since the epoch), and its signature. */
export async function previewCookieValue(secret: string, expires: number): Promise<string> {
  return `${expires}.${await sign(secret, `cookie:${expires}`)}`;
}

/** True when the preview cookie was made by `previewCookieValue` and hasn't expired. */
export async function isValidPreviewCookie(
  value: string | undefined,
  secret: string,
  now = Date.now(),
): Promise<boolean> {
  const [expires, signature, ...rest] = (value ?? "").split(".");
  return (
    !!expires &&
    !!signature &&
    rest.length === 0 &&
    Number(expires) > now &&
    (await verify(secret, `cookie:${expires}`, signature))
  );
}

/**
 * A path on this site, safe to redirect to: not `//host`, and nothing browsers strip or rewrite
 * into one (backslashes, tabs and other control characters).
 */
export function isSitePath(path: string): boolean {
  return (
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("\\") &&
    // oxlint-disable-next-line no-control-regex
    !/[\u0000-\u001f\u007f]/.test(path)
  );
}

async function sign(secret: string, message: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    new TextEncoder().encode(message),
  );
  return base64url(new Uint8Array(signature));
}

async function verify(secret: string, message: string, signature: string): Promise<boolean> {
  const bytes = fromBase64url(signature);
  // crypto.subtle.verify compares in constant time
  return (
    !!bytes &&
    crypto.subtle.verify("HMAC", await hmacKey(secret), bytes, new TextEncoder().encode(message))
  );
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function fromBase64url(value: string): Uint8Array<ArrayBuffer> | undefined {
  try {
    const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return undefined;
  }
}
