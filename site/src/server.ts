import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";

import { apexRedirect } from "./features/routing/apexRedirect";
import { paraglideMiddleware } from "./paraglide/server.js";

const startFetch = createStartHandler(defaultStreamHandler);

/**
 * The Worker's entry: the apex → www redirect, then TanStack Start, inside Paraglide's middleware,
 * which picks the request's language (cookie, then Accept-Language: project.inlang) so getLocale()
 * returns it everywhere the request is handled. There's no language in the URL, so the original
 * request is passed on.
 */
export default createServerEntry({
  fetch: (request, options) =>
    apexRedirect(request) ?? paraglideMiddleware(request, () => startFetch(request, options)),
});
