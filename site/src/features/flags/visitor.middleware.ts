import { createMiddleware } from "@tanstack/react-start";
import { getCookie, setCookie, setResponseHeaders } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";

import { isAnalyticsProxyPath } from "@/features/analytics/proxy";

import { betaCookieName, distinctIdCookieName, flagDefaults, posthogCookieName } from "./config";
import { evaluateFlags } from "./flags.server";
import { parseBetaOptIns, parseFlagOverrides, resolveDistinctId, type Visitor } from "./visitor";

/**
 * Identifies the visitor and evaluates their flags, once per request, before anything renders.
 * A first-time visitor is given a distinct ID here and it's set as a cookie on this response, so
 * their flags are sticky from the first page: posthog-js is bootstrapped with the same ID
 * (__root.tsx) and every later request reuses it.
 */
export const visitorMiddleware = createMiddleware().server(async ({ next, request }) => {
  // The analytics proxies don't render anything, so skip identifying and evaluating flags
  if (isAnalyticsProxyPath(new URL(request.url).pathname)) {
    const visitor: Visitor = { distinctId: "", flags: { ...flagDefaults }, betaOptIns: [] };
    return next({ context: { visitor } });
  }

  const { distinctId, isNew } = resolveDistinctId({
    posthog: getCookie(posthogCookieName),
    distinctId: getCookie(distinctIdCookieName),
  });
  if (isNew) {
    setCookie(distinctIdCookieName, distinctId, {
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
      sameSite: "lax",
      secure: true,
      httpOnly: true,
    });
  }

  const betaOptIns = parseBetaOptIns(getCookie(betaCookieName));
  const flags =
    parseFlagOverrides(env.FLAG_OVERRIDES) ?? (await evaluateFlags(distinctId, betaOptIns));

  // Pages differ per visitor while flags decide content, so no shared caching. Switch to public
  // caching when the cms-content flag is removed.
  setResponseHeaders(new Headers({ "Cache-Control": "private, max-age=60", Vary: "Cookie" }));

  const visitor: Visitor = { distinctId, flags, betaOptIns };
  return next({ context: { visitor } });
});
