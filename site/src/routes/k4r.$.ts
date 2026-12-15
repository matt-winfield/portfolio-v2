import { createFileRoute } from "@tanstack/react-router";

import { unaliasPosthogPath } from "@/features/analytics/posthogPaths";
import { proxyTo } from "@/features/analytics/proxy";

/**
 * PostHog, proxied on the site's domain (posthog-js's api_host, see posthogApiHost). Static assets come
 * from PostHog's assets host, everything else from its EU ingestion host. posthog-js sends some
 * paths under an alias (posthogPaths.ts), which is mapped back here.
 */
const handle = ({ request }: { request: Request }) => {
  const { pathname } = new URL(request.url);
  return pathname.startsWith("/k4r/static/")
    ? proxyTo(request, "https://eu-assets.i.posthog.com", "/k4r")
    : proxyTo(request, "https://eu.i.posthog.com", "/k4r", unaliasPosthogPath);
};

export const Route = createFileRoute("/k4r/$")({
  server: { handlers: { GET: handle, POST: handle, OPTIONS: handle } },
});
