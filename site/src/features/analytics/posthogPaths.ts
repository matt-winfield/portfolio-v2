import { posthogApiHost } from "@/features/flags/config";

/**
 * Hides the paths posthog-js requests through the proxy, so ad-block lists' path rules can't match
 * them on our domain (EasyPrivacy has `/i/v0/e/*`, which matches whatever the proxy's prefix is).
 * The paths come from posthog-js and PostHog's remote config, which can change them, so every path
 * is encoded rather than a known few. posthog-js encodes them (`rewriteRequestPath`) and the proxy
 * (routes/k4r.$.ts) decodes them.
 *
 * A path is XORed with this site's key and base64url-encoded into one path segment:
 * `/k4r/i/v0/e/` becomes `/k4r/<token>`. The key makes tokens differ from any other site's, so a
 * list can't add one rule for every site that does this. Encoding is deterministic, which
 * posthog-js needs to recognise its own requests (it leaves them out of recorded network activity).
 * Query strings aren't encoded: posthog-js keys its own requests by path, and the query varies per
 * request.
 */
const key = new TextEncoder().encode("matt-winfield");

/** For posthog-js's `rewriteRequestPath`: a request path to the proxy, with the rest encoded. */
export function encodePosthogPath(pathname: string): string {
  if (!pathname.startsWith(`${posthogApiHost}/`)) {
    return pathname;
  }
  return `${posthogApiHost}/${encode(pathname.slice(posthogApiHost.length))}`;
}

/**
 * For the proxy: the PostHog path a request path (with the proxy's prefix removed) stands for.
 * A path that isn't a token is passed through as is, for pages loaded before tokens were used.
 */
export function decodePosthogPath(path: string): string {
  const token = path.slice(1);
  if (!path.startsWith("/") || token === "" || token.includes("/")) {
    return path;
  }
  const decoded = decode(token);
  return decoded?.startsWith("/") ? decoded : path;
}

function encode(path: string): string {
  const bytes = xorWithKey(new TextEncoder().encode(path));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function decode(token: string): string | undefined {
  try {
    const binary = atob(token.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(xorWithKey(bytes));
  } catch {
    return undefined;
  }
}

function xorWithKey(bytes: Uint8Array): Uint8Array {
  return bytes.map((byte, index) => byte ^ key[index % key.length]);
}
