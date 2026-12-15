import { createFileRoute } from "@tanstack/react-router";

import { decodePosthogPath } from "@/features/analytics/posthogPaths";
import { proxyTo } from "@/features/analytics/proxy";
import { posthogApiHost } from "@/features/flags/config";

/**
 * PostHog, proxied on the site's domain (posthog-js's api_host, see posthogApiHost). posthog-js
 * encodes the paths it requests (posthogPaths.ts), which are decoded here. Static assets come from
 * PostHog's assets host, everything else from its EU ingestion host.
 */
const handle = ({ request }: { request: Request }) => {
  const path = decodePosthogPath(new URL(request.url).pathname.slice(posthogApiHost.length));
  const origin = path.startsWith("/static/")
    ? "https://eu-assets.i.posthog.com"
    : "https://eu.i.posthog.com";
  return proxyTo(request, origin, posthogApiHost, decodePosthogPath);
};

export const Route = createFileRoute("/k4r/$")({
  server: { handlers: { GET: handle, POST: handle, OPTIONS: handle } },
});
