import { createMiddleware } from "@tanstack/react-start";
import { getCookie, setCookie, setResponseHeaders } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";

import { isAnalyticsProxyPath } from "@/features/analytics/proxy";
import { isPreviewing, previewPath } from "@/features/preview/preview.server";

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
  // The analytics proxies and /preview don't render anything, so skip identifying and evaluating
  // flags (and setting Cache-Control: /preview's redirects must never be cached)
  const { pathname } = new URL(request.url);
  if (isAnalyticsProxyPath(pathname) || pathname === previewPath) {
    const visitor: Visitor = {
      distinctId: "",
      flags: { ...flagDefaults },
      betaOptIns: [],
      preview: false,
    };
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

  // Pages are the same for everyone with the same cookies (Vary). Not shared while this response
  // sets the visitor's ID, which the page holds. Drafts change with each save, so previews aren't
  // cached at all. A flag that changes what pages show would need `private` again.
  const preview = await isPreviewing();
  setResponseHeaders(
    new Headers({
      "Cache-Control": preview
        ? "private, no-store"
        : isNew
          ? "private, max-age=60"
          : "public, max-age=60",
      Vary: "Cookie",
      // Drafts can only be framed by the site and the CMS (its Live Preview panel)
      ...(preview && {
        "Content-Security-Policy": `frame-ancestors 'self' ${new URL(env.CMS_URL).origin}`,
      }),
    }),
  );

  const visitor: Visitor = { distinctId, flags, betaOptIns, preview };
  return next({ context: { visitor } });
});
