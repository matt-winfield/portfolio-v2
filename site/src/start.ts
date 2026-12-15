import {
  sentryGlobalFunctionMiddleware,
  sentryGlobalRequestMiddleware,
} from "@sentry/tanstackstart-react";
import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

import { posthogSessionMiddleware } from "./features/monitoring/posthogSession";

import { visitorMiddleware } from "./features/flags/visitor.middleware";

/**
 * Server functions are same-origin RPC endpoints: reject cross-site calls (judged by
 * Sec-Fetch-Site, else Origin, else Referer). Calls made during SSR don't go over HTTP, so this
 * only applies to calls from the browser.
 */
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

/**
 * Global middleware, in order. Sentry's come first, so they see every request and server function
 * (Sentry's docs require it), then the PostHog session is put on Sentry's scope. CSRF checks come
 * next, so rejected calls never set a visitor
 * cookie or evaluate flags. Then every request (page, server function, server route) identifies
 * the visitor and evaluates their flags; server functions read them from `context.visitor`.
 */
export const startInstance = createStart(() => ({
  requestMiddleware: [
    sentryGlobalRequestMiddleware,
    posthogSessionMiddleware,
    csrfMiddleware,
    visitorMiddleware,
  ],
  functionMiddleware: [sentryGlobalFunctionMiddleware],
}));
