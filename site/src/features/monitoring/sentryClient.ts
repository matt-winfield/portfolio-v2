import * as Sentry from "@sentry/tanstackstart-react";
import type { Log } from "@sentry/tanstackstart-react";
import type { AnyRouter } from "@tanstack/react-router";
import { posthog } from "posthog-js";

import { encodePosthogPath } from "@/features/analytics/posthogPaths";
import { posthogApiHost } from "@/features/flags/config";

import { sentryDsn, sentryOrganization, sentryProjectId } from "./config";

/**
 * Sentry in the browser: errors, navigation traces and console logs. Session replay is PostHog's
 * (features/flags/posthogClient.ts), and each error and log links to the replay of its session. Events go
 * through the shared proxy's Sentry tunnel on our own domain, as ad blockers block sentry.io. Off
 * while there's no DSN.
 */
export function initSentryClient(router: AnyRouter): void {
  if (!sentryDsn) {
    return;
  }
  Sentry.init({
    dsn: sentryDsn,
    environment: "production",
    tunnel: encodePosthogPath(`${posthogApiHost}/sentry-envelope`, posthogApiHost),
    integrations: [
      Sentry.tanstackRouterBrowserTracingIntegration(router),
      Sentry.consoleLoggingIntegration(),
      posthog.sentryIntegration({
        organization: sentryOrganization,
        projectId: sentryProjectId(sentryDsn),
      }),
    ],
    tracesSampleRate: 1.0,
    beforeSendLog: withPosthogSession,
  });
}

/**
 * Puts the PostHog session ID on a log, as the server does on its own (posthogSession.ts), so the
 * log links to the replay of what the visitor was doing. None before PostHog has started, or when
 * analytics is off, as there's no replay then.
 */
function withPosthogSession(log: Log): Log {
  if (!posthog.__loaded || posthog.has_opted_out_capturing()) {
    return log;
  }
  const sessionId = posthog.get_session_id();
  if (!sessionId) {
    return log;
  }
  return { ...log, attributes: { ...log.attributes, "posthog.session_id": sessionId } };
}
