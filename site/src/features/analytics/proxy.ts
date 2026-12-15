/**
 * The site proxies its analytics on its own domain (PostHog under /k4r, Plausible under /pl),
 * so ad blockers that block third-party analytics domains don't drop events.
 */
export const analyticsProxyPrefixes = ["/k4r/", "/pl/"] as const;

/** True for requests to the analytics proxies, which don't need a visitor or flags. */
export function isAnalyticsProxyPath(pathname: string): boolean {
  return analyticsProxyPrefixes.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Forwards a request to `origin`, with `prefix` removed from the path and the rest passed through
 * `rewritePath`: the method, body, query and headers are kept, the Host header is the upstream's,
 * and cookies aren't forwarded.
 */
export function proxyTo(
  request: Request,
  origin: string,
  prefix: string,
  rewritePath: (path: string) => string = (path) => path,
): Promise<Response> {
  const url = new URL(request.url);
  const upstream = new URL(rewritePath(url.pathname.slice(prefix.length)) + url.search, origin);
  const headers = new Headers(request.headers);
  headers.delete("cookie");
  headers.set("host", upstream.host);
  return fetch(upstream, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    redirect: "manual",
  });
}
