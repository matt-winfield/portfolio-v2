import { posthogApiHost } from "@/features/flags/config";

/**
 * PostHog paths that ad-block lists match on any domain, whatever the proxy's prefix (EasyPrivacy
 * has `/i/v0/e/*`), and the meaningless path posthog-js sends each under instead. The proxy
 * (routes/k4r.$.ts) maps them back before forwarding to PostHog.
 */
const aliases = [{ path: "/i/v0/", alias: "/m2/" }] as const;

/**
 * For posthog-js's `rewriteRequestPath`: a request path to the proxy, with any blocked PostHog path
 * swapped for its alias. `/k4r/i/v0/e/` becomes `/k4r/m2/e/`.
 */
export function aliasPosthogPath(pathname: string): string {
  if (!pathname.startsWith(`${posthogApiHost}/`)) {
    return pathname;
  }
  const path = pathname.slice(posthogApiHost.length);
  const match = aliases.find(({ path: blocked }) => path.startsWith(blocked));
  return match ? posthogApiHost + match.alias + path.slice(match.path.length) : pathname;
}

/**
 * For the proxy: the PostHog path an aliased one (with the proxy's prefix removed) stands for.
 * `/m2/e/` becomes `/i/v0/e/`; any other path is unchanged.
 */
export function unaliasPosthogPath(path: string): string {
  const match = aliases.find(({ alias }) => path.startsWith(alias));
  return match ? match.path + path.slice(match.alias.length) : path;
}
