import type { Access, Where } from "payload";

/**
 * Draft previews on the site. Content has drafts (versions.drafts): visitors only ever get published
 * content, and the Preview button opens the site in preview mode, where it shows the latest drafts.
 *
 * - The button's link carries a signature made with PREVIEW_SECRET, which the CMS and the site
 *   share (infra/src/secrets.ts). The site checks it before turning preview mode on
 *   (site/src/features/preview), so only someone who can open the CMS admin can make one.
 * - In preview mode, the site reads drafts by sending the same secret in a header, which
 *   `publishedOrPreview` accepts. Anyone else asking for drafts still only gets published content.
 *
 * The link format must match site/src/features/preview/signature.ts.
 */

/** How long a Preview link works. Payload makes it when the document opens in the admin */
const linkLifetimeMs = 4 * 60 * 60 * 1000;

/** Matches no document */
const nothing: Where = { id: { exists: false } };
const publishedOnly: Where = { _status: { equals: "published" } };

/** The header the site sends PREVIEW_SECRET in when it reads drafts */
export const previewSecretHeader = "x-preview-secret";

/**
 * Read access for content with drafts: published to everyone, drafts to editors and the site's
 * previews. Anyone else asking for drafts (`?draft=true`) gets nothing: filtering drafts by status
 * would return a shifting subset (documents whose latest version happens to be published).
 */
export const publishedOrPreview: Access = ({ req }) => {
  if (req.user || isSitePreview(req.headers)) {
    return true;
  }
  return isDraftRequest(req.query) ? nothing : publishedOnly;
};

/**
 * `admin.preview` for a collection or global: a signed link to the page that shows the document, or
 * null (no Preview button) without PREVIEW_SECRET or when the document has no page yet.
 */
export function previewOn(pathFor: (doc: Record<string, unknown>) => string | null) {
  return async (doc: Record<string, unknown>): Promise<string | null> => {
    const path = pathFor(doc);
    const secret = process.env.PREVIEW_SECRET;
    if (!path || !secret) return null;
    return signedPreviewLink(siteOrigin(), path, secret, Date.now() + linkLifetimeMs);
  };
}

/** The site's preview link for `path`, valid until `expires` (ms since the epoch). Exported for tests. */
export async function signedPreviewLink(
  origin: string,
  path: string,
  secret: string,
  expires: number,
): Promise<string> {
  const signature = await sign(secret, `link:${path}:${expires}`);
  const query = new URLSearchParams({ path, expires: String(expires), signature });
  return `${origin}/preview?${query}`;
}

function isDraftRequest(query: Record<string, unknown> | undefined): boolean {
  return query?.draft === "true" || query?.draft === true;
}

function isSitePreview(headers: Headers): boolean {
  const secret = process.env.PREVIEW_SECRET;
  const sent = headers.get(previewSecretHeader);
  return !!secret && !!sent && constantTimeEqual(sent, secret);
}

function siteOrigin(): string {
  return process.env.SITE_ORIGIN || "http://localhost:5173";
}

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Buffer.from(signature).toString("base64url");
}

/** Compares without stopping at the first difference, so timing doesn't reveal the secret */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index++) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}
