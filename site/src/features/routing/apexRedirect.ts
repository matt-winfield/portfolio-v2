/** The bare domain; its custom domain (wrangler.jsonc) only redirects to www. */
export const apexHostname = "matt-winfield.com";

/** A permanent redirect to www for requests to the bare domain (path and query kept). */
export function apexRedirect(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (url.hostname !== apexHostname) {
    return undefined;
  }
  url.hostname = `www.${apexHostname}`;
  return Response.redirect(url.toString(), 301);
}
