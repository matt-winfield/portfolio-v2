import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";

import { apexRedirect } from "./features/routing/apexRedirect";

const startFetch = createStartHandler(defaultStreamHandler);

/** The Worker's entry: the apex → www redirect, then TanStack Start. */
export default createServerEntry({
  fetch: (request, options) => apexRedirect(request) ?? startFetch(request, options),
});
