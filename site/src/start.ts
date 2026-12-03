import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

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
 * Global middleware, in order. CSRF checks come first, so rejected calls never set a visitor
 * cookie or evaluate flags. Then every request (page, server function, server route) identifies
 * the visitor and evaluates their flags; server functions read them from `context.visitor`.
 */
export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, visitorMiddleware],
}));
