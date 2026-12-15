import * as Sentry from "@sentry/tanstackstart-react";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { GeneralErrorBoundary } from "./components/errorBoundary";
import { NotFound } from "./components/notFound";
import { adoptServerRenderedLocale } from "./features/i18n/locale";
import { initSentryClient } from "./features/monitoring/sentryClient";
import { routeTree } from "./routeTree.gen";

/**
 * A router per request (Start calls this for each SSR request and once in the browser), each with
 * its own QueryClient, so no data is shared between visitors.
 */
export function getRouter() {
  adoptServerRenderedLocale();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000 } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    // React Query decides freshness, not the router's preload cache
    defaultPreloadStaleTime: 0,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: ({ error }) => <GeneralErrorBoundary error={error} />,
    // An error page catches the error, so it never reaches Sentry's global handlers
    defaultOnCatch: (error) => {
      Sentry.captureException(error);
    },
  });

  setupRouterSsrQueryIntegration({ router, queryClient });
  if (!router.isServer) {
    initSentryClient(router);
  }
  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
