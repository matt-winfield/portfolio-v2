import * as Sentry from "@sentry/cloudflare";
import { wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";

import { sentryDsn } from "./features/monitoring/config";
import { dropRouterControlFlow } from "./features/monitoring/routerControlFlow";
import { previewLocaleStrategy } from "./features/preview/preview.server";
import { apexRedirect } from "./features/routing/apexRedirect";
import { defineCustomServerStrategy } from "./paraglide/runtime.js";
import { paraglideMiddleware } from "./paraglide/server.js";

const startFetch = createStartHandler(defaultStreamHandler);
defineCustomServerStrategy("custom-preview", previewLocaleStrategy);

/**
 * The Worker's entry: the apex → www redirect, then TanStack Start, inside Paraglide's middleware,
 * which picks the request's language (a preview's, then the cookie, then Accept-Language:
 * project.inlang) so getLocale() returns it everywhere the request is handled. There's no language in the URL, so the original
 * request is passed on.
 */
const entry = createServerEntry({
  fetch: (request, options) =>
    apexRedirect(request) ?? paraglideMiddleware(request, () => startFetch(request, options)),
});

/**
 * Inside Sentry: errors, traces and logs for every request (off while there's no DSN). The release
 * is the Worker version, from the CF_VERSION_METADATA binding. The router's notFound() and redirect()
 * aren't errors, so they aren't reported.
 */
export default Sentry.withSentry(
  () => ({
    dsn: sentryDsn,
    tracesSampleRate: 1.0,
    integrations: [Sentry.consoleLoggingIntegration()],
    environment: "production",
    beforeSend: dropRouterControlFlow,
  }),
  wrapFetchWithSentry(entry),
);
