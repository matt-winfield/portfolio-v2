import * as Sentry from "@sentry/tanstackstart-react";
import type { AnyRouter } from "@tanstack/react-router";
import { posthog } from "posthog-js";

import { encodePosthogPath } from "@/features/analytics/posthogPaths";
import { posthogApiHost } from "@/features/flags/config";

import { sentryDsn, sentryOrganization, sentryProjectId } from "./config";

/**
 * Sentry in the browser: errors, navigation traces and console logs. Session replay is PostHog's
 * (features/flags/posthogClient.ts), and each error links to the replay of its session. Events go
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
  });
}
