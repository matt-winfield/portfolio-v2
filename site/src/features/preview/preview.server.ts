import { getCookie } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";

import { previewLocaleCookie } from "@/features/i18n/locale";
import { isLocale } from "@/paraglide/runtime.js";

import {
  isSitePath,
  isValidPreviewCookie,
  isValidPreviewLink,
  parsePreviewLink,
  previewCookieValue,
  previewSessionSeconds,
} from "./signature";

/**
 * Draft previews: the CMS's Preview button opens /preview with a signed link (signature.ts). That
 * turns preview mode on with a signed cookie, so pages show the CMS's latest drafts
 * (contentSource.server.ts) under a banner (previewBanner.tsx) until it expires or is exited.
 *
 * The link can also carry the language the document is being edited in (`locale`): the preview
 * shows the page in that language (previewLocaleStrategy), without changing the language the
 * editor otherwise sees the site in.
 */

const cookieName = "draft-preview";

/** The route that turns preview mode on and off (routes/preview.ts) */
export const previewPath = "/preview";

/** True when this request is in preview mode (it has a valid preview cookie). */
export async function isPreviewing(): Promise<boolean> {
  const secret = env.PREVIEW_SECRET;
  return !!secret && isValidPreviewCookie(getCookie(cookieName), secret);
}

/**
 * A Paraglide strategy (server.ts) that comes before the visitor's own choice: in preview mode, the
 * language the Preview link asked for. Its cookie alone does nothing, outside preview mode.
 */
export const previewLocaleStrategy = {
  getLocale: async (request?: Request): Promise<string | undefined> => {
    const cookies = parseCookies(request?.headers.get("Cookie") ?? null);
    const locale = cookies.get(previewLocaleCookie);
    const secret = env.PREVIEW_SECRET;
    if (!locale || !isLocale(locale) || !secret) {
      return undefined;
    }
    return (await isValidPreviewCookie(cookies.get(cookieName), secret)) ? locale : undefined;
  },
};

/**
 * GET /preview (previewPath): `?path&expires&signature[&locale]` (a Preview link) turns preview mode
 * on and opens the page; `?exit&path` turns it off and goes back to the page.
 */
export async function handlePreviewRequest(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;

  if (params.has("exit")) {
    const path = params.get("path");
    return redirect(path && isSitePath(path) ? path : "/", [
      `${cookieName}=; Max-Age=0; HttpOnly`,
      `${previewLocaleCookie}=; Max-Age=0`,
    ]);
  }

  const secret = env.PREVIEW_SECRET;
  const link = parsePreviewLink(params);
  if (!secret || !link || !(await isValidPreviewLink(link, secret))) {
    return new Response(
      "This preview link isn't valid or has expired. Open the document in the CMS and use its Preview button again.",
      { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const expires = Date.now() + previewSessionSeconds * 1000;
  const value = await previewCookieValue(secret, expires);
  const locale = params.get("locale");
  return redirect(link.path, [
    `${cookieName}=${value}; Max-Age=${previewSessionSeconds}; HttpOnly`,
    // Readable by the page: the language menu clears it, to leave the preview's language
    locale && isLocale(locale)
      ? `${previewLocaleCookie}=${locale}; Max-Age=${previewSessionSeconds}`
      : `${previewLocaleCookie}=; Max-Age=0`,
  ]);
}

function redirect(path: string, cookies: string[]): Response {
  const headers = new Headers({
    Location: path,
    "Cache-Control": "no-store",
    // Keeps the link's signature out of the Referer the next page sends
    "Referrer-Policy": "no-referrer",
  });
  for (const cookie of cookies) {
    headers.append("Set-Cookie", `${cookie}; Path=/; Secure; SameSite=Lax`);
  }
  return new Response(null, { status: 302, headers });
}

/** A Cookie header's cookies, by name */
function parseCookies(header: string | null): Map<string, string> {
  return new Map(
    (header ?? "").split(";").flatMap((pair) => {
      const index = pair.indexOf("=");
      return index === -1 ? [] : [[pair.slice(0, index).trim(), pair.slice(index + 1).trim()]];
    }),
  );
}
