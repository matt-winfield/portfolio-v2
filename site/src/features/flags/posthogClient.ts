import { posthog } from "posthog-js";

import { encodePosthogPath } from "@/features/analytics/posthogPaths";

import { type Flags, posthogApiHost, posthogProjectKey, posthogUiHost } from "./config";

let ready: Promise<void> | undefined;
/** Whether posthog.init has run: before then, posthog-js reads and writes opt-outs under the wrong key. */
let started = false;
const recordingListeners = new Set<() => void>();

/**
 * Starts posthog-js with the flags the server evaluated for this page, so the browser agrees with
 * the server and events carry `$feature/<flag>` properties. Safe to call more than once.
 *
 * posthog-js starts once its bundled extensions have loaded (see loadExtensions), so it never
 * fetches them from PostHog itself.
 */
export function initPosthog(flags: Flags, distinctId: string): Promise<void> {
  ready ??= loadExtensions().then(() => {
    if (!posthog.__loaded) {
      startPosthog(flags, distinctId);
    }
    started = true;
    notifyRecordingListeners();
  });
  return ready;
}

/**
 * Captures a pageview for the current URL once posthog-js has started. The URL is read now, so a
 * navigation that happens before then is still recorded against the right page.
 */
export function capturePageview(): void {
  const url = window.location.href;
  void ready?.then(() => posthog.capture("$pageview", { $current_url: url }));
}

/**
 * Whether PostHog may record this visitor: true unless they opted out (features/footer.tsx).
 * Undefined until posthog-js has started, since only then does it read their stored choice.
 */
export function recordingState(): boolean | undefined {
  return started ? !posthog.has_opted_out_capturing() : undefined;
}

/** Calls back when recordingState may have changed: when posthog-js starts, and on each choice. */
export function subscribeToRecording(listener: () => void): () => void {
  recordingListeners.add(listener);
  return () => recordingListeners.delete(listener);
}

/**
 * Stores the visitor's choice. Ignored until posthog-js has started, when it would be stored under
 * a key posthog-js never reads; the toggle isn't shown until then.
 */
export function setRecordingOn(on: boolean): void {
  if (!started) {
    return;
  }
  if (on) {
    posthog.opt_in_capturing();
  } else {
    posthog.opt_out_capturing();
  }
  notifyRecordingListeners();
}

/**
 * Loads the session recorder, dead-click and web-vitals extensions from the site's own bundle (clientExtras.ts).
 * They register themselves on `window.__PosthogExtensions__`, which posthog-js checks before
 * lazy-loading them. Lazy-loaded, they'd be posthog-recorder.js, dead-clicks-autocapture.js and web-vitals.js,
 * which ad-block lists block by file name on any domain. A failed load isn't fatal: posthog-js
 * falls back to fetching the extensions itself.
 */
async function loadExtensions(): Promise<void> {
  try {
    await import("./clientExtras");
  } catch {
    // posthog-js fetches them itself
  }
}

function notifyRecordingListeners(): void {
  for (const listener of recordingListeners) {
    listener();
  }
}

function startPosthog(flags: Flags, distinctId: string): void {
  posthog.init(posthogProjectKey, {
    api_host: posthogApiHost,
    ui_host: posthogUiHost,
    // Every path goes to the proxy encoded, so ad-block lists' path rules can't match it (posthogPaths.ts)
    rewriteRequestPath: (url) => {
      url.pathname = encodePosthogPath(url.pathname, posthogApiHost);
      return url;
    },
    person_profiles: "always",
    capture_pageview: false, // Pageviews are captured with capturePageview, for client-side navigation
    // On by default only with automatic pageviews; without them bounce rate and duration are wrong
    capture_pageleave: true,
    // Sends the session ID with the site's own requests, so its Sentry logs link to the replay
    tracing_headers: [window.location.hostname],
    // The ID and flags the server used (visitor.middleware.ts), so both agree from the first page
    bootstrap: { distinctID: distinctId, featureFlags: flags },
  });
}
