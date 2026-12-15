/**
 * For posthog-js's `rewriteRequestPath`: a request path to the PostHog proxy, with the rest
 * encoded so ad-block lists' path rules can't match it (EasyPrivacy has `/i/v0/e/*`). The proxy is
 * the shared Worker in matt-winfield/infrastructure (posthog-proxy/), routed to this site's prefix;
 * this is its README's copy of the encoding, which it decodes.
 */
export function encodePosthogPath(pathname: string, prefix: string): string {
  if (!pathname.startsWith(`${prefix}/`)) return pathname;
  const key = new TextEncoder().encode("matt-winfield");
  const bytes = new TextEncoder()
    .encode(pathname.slice(prefix.length))
    .map((byte, index) => byte ^ key[index % key.length]!);
  const token = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  return `${prefix}/${token}`;
}
