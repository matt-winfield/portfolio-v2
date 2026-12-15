import * as Sentry from "@sentry/tanstackstart-react";
import { createMiddleware } from "@tanstack/react-start";

/**
 * posthog-js sends the visitor's replay session ID with the site's own requests (its
 * `tracing_headers` option, features/flags/posthogClient.ts). Putting it on the request's Sentry
 * logs, errors and trace links each of them to the replay of what the visitor was doing.
 */
export const posthogSessionMiddleware = createMiddleware().server(({ request, next }) => {
  tagPosthogSession(request.headers.get("x-posthog-session-id"));
  return next();
});

export function tagPosthogSession(sessionId: string | null): void {
  if (!sessionId || !sessionIdPattern.test(sessionId)) {
    return;
  }
  const scope = Sentry.getIsolationScope();
  scope.setAttributes({ [attributeName]: sessionId });
  scope.setTag(attributeName, sessionId);
}

const attributeName = "posthog.session_id";

/** posthog-js's session IDs are UUIDs; anything else is ignored rather than logged. */
const sessionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
