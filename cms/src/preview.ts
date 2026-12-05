import type { Access, LivePreviewConfig, Where } from "payload";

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

/**
 * How long a Preview link works, at least: from 4 to 5 hours, since expiries are rounded up to the
 * hour. Payload makes links when a document opens and, for Live Preview, after every save; a link
 * that changed with each save would reload the Live Preview panel every time.
 */
const linkLifetimeHours = 4;
const hourMs = 60 * 60 * 1000;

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
 * `admin.preview` and `admin.livePreview` for a collection or global, spread into its `admin`. Both
 * open the page that shows the document (`pathFor`) on the site, in preview mode:
 * - Preview opens it in a new tab.
 * - Live Preview shows it beside the editor. Drafts autosave (access.ts `drafts`), and after each
 *   save Payload tells the page, which refetches its content (site/src/features/preview).
 *
 * Both show the page in the language being edited (the admin's locale), whatever language the editor
 * normally sees the site in.
 *
 * Neither is shown without PREVIEW_SECRET, or while the document has no page yet.
 */
export function previewsOn(pathFor: (doc: Record<string, unknown>) => string | null): {
  preview: (doc: Record<string, unknown>, options?: { locale?: string }) => Promise<string | null>;
  livePreview: LivePreviewConfig;
} {
  return {
    preview: (doc, options) => previewLink(pathFor(doc), options?.locale),
    livePreview: {
      url: ({ data, locale }) => previewLink(pathFor(data), locale?.code),
      breakpoints,
    },
  };
}

/**
 * The site's preview link for `path`, valid until `expires` (ms since the epoch), showing the page in
 * `locale` if given. The locale isn't signed: it only picks the language, which anyone can do.
 * Exported for tests.
 */
export async function signedPreviewLink(
  origin: string,
  path: string,
  secret: string,
  expires: number,
  locale?: string,
): Promise<string> {
  const signature = await sign(secret, `link:${path}:${expires}`);
  const query = new URLSearchParams({ path, expires: String(expires), signature });
  if (locale) {
    query.set("locale", locale);
  }
  return `${origin}/preview?${query}`;
}

/** Device sizes offered in the Live Preview toolbar, besides "Responsive" (the panel's width) */
const breakpoints = [
  { name: "mobile", label: "Mobile", width: 390, height: 844 },
  { name: "tablet", label: "Tablet", width: 820, height: 1180 },
  { name: "desktop", label: "Desktop", width: 1440, height: 900 },
];

async function previewLink(path: string | null, locale?: string): Promise<string | null> {
  const secret = process.env.PREVIEW_SECRET;
  if (!path || !secret) return null;
  const expires = (Math.ceil(Date.now() / hourMs) + linkLifetimeHours) * hourMs;
  return signedPreviewLink(siteOrigin(), path, secret, expires, locale);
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
