import { createFileRoute } from "@tanstack/react-router";

import { proxyTo } from "@/features/analytics/proxy";

/**
 * PostHog, proxied on the site's domain (posthog-js's api_host is "/ingest"). Static assets come
 * from PostHog's assets host, everything else from its EU ingestion host.
 */
const handle = ({ request }: { request: Request }) => {
  const { pathname } = new URL(request.url);
  return pathname.startsWith("/ingest/static/")
    ? proxyTo(request, "https://eu-assets.i.posthog.com", "/ingest")
    : proxyTo(request, "https://eu.i.posthog.com", "/ingest");
};

export const Route = createFileRoute("/ingest/$")({
  server: { handlers: { GET: handle, POST: handle, OPTIONS: handle } },
});
