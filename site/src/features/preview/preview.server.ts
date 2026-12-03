import { getCookie } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";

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
 * GET /preview (previewPath): `?path&expires&signature` (a Preview link) turns preview mode on and opens the
 * page; `?exit&path` turns it off and goes back to the page.
 */
export async function handlePreviewRequest(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;

  if (params.has("exit")) {
    const path = params.get("path");
    return redirect(path && isSitePath(path) ? path : "/", `${cookieName}=; Max-Age=0`);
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
  return redirect(link.path, `${cookieName}=${value}; Max-Age=${previewSessionSeconds}`);
}

function redirect(path: string, cookie: string): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: path,
      "Set-Cookie": `${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax`,
      "Cache-Control": "no-store",
      // Keeps the link's signature out of the Referer the next page sends
      "Referrer-Policy": "no-referrer",
    },
  });
}
