import { createStart } from "@tanstack/react-start";

import { visitorMiddleware } from "./features/flags/visitor.middleware";

/**
 * Global middleware. Every request (page, server function, server route) first identifies the
 * visitor and evaluates their flags; server functions read them from `context.visitor`.
 */
export const startInstance = createStart(() => ({
  requestMiddleware: [visitorMiddleware],
}));
