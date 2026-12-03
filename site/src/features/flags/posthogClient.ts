import { posthog } from "posthog-js";

import { type Flags, posthogApiHost, posthogProjectKey, posthogUiHost } from "./config";

/**
 * Starts posthog-js with the flags the server evaluated for this page, so the browser agrees with
 * the server and events carry `$feature/<flag>` properties. Safe to call more than once.
 */
export function initPosthog(flags: Flags, distinctId: string): void {
  if (posthog.__loaded) {
    return;
  }
  posthog.init(posthogProjectKey, {
    api_host: posthogApiHost,
    ui_host: posthogUiHost,
    person_profiles: "always",
    capture_pageview: false, // Pageviews are captured in __root.tsx, for client-side navigation
    // The ID and flags the server used (visitor.middleware.ts), so both agree from the first page
    bootstrap: { distinctID: distinctId, featureFlags: flags },
  });
}
