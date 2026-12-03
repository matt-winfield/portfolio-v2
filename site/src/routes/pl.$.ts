import { createFileRoute } from "@tanstack/react-router";

import { proxyTo } from "@/features/analytics/proxy";

/** Plausible, proxied on the site's domain: its script (/pl/js/script.js) and events (/pl/api/event). */
const handle = ({ request }: { request: Request }) =>
  proxyTo(request, "https://plausible.io", "/pl");

export const Route = createFileRoute("/pl/$")({
  server: { handlers: { GET: handle, POST: handle } },
});
