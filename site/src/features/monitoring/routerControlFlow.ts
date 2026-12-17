import type { ErrorEvent, EventHint } from "@sentry/cloudflare";
import { isNotFound, isRedirect } from "@tanstack/react-router";

/**
 * Sentry's TanStack Start middleware (src/start.ts) reports everything a server function or
 * request throws, including the router's notFound() and redirect(), which are control flow rather
 * than errors: an unknown blog slug is a 404 page, not a crash. This drops those events.
 */
export function dropRouterControlFlow(event: ErrorEvent, hint: EventHint): ErrorEvent | null {
  const thrown = hint.originalException;
  return isNotFound(thrown) || isRedirect(thrown) ? null : event;
}
