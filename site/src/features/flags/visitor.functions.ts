import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

/**
 * The visitor's distinct ID and flags, as the request middleware determined them
 * (visitor.middleware.ts). The root route passes them to posthog-js, so the browser uses the same
 * ID and flags as the server from the first page.
 */
export const getVisitor = createServerFn().handler(({ context: { visitor } }) => {
  // Opted-in previews that are on, for the preview badge
  const previews = visitor.betaOptIns.filter((key) => visitor.flags[key]);
  // Where Live Preview's messages come from (features/preview/liveRefresh.ts)
  const cmsOrigin = visitor.preview ? new URL(env.CMS_URL).origin : undefined;
  return { ...visitor, previews, cmsOrigin };
});
