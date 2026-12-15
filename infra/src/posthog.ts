import * as posthog from "@pulumi/posthog";

import { posthogProjectId } from "./config";

/**
 * The site's PostHog project settings: session replay, heatmaps and web vitals on. Errors stay in
 * Sentry, so exception autocapture is off. Visitors turn analytics on or off from "Privacy
 * options" in the footer (site/src/features/analytics/privacyOptions.tsx). Authorized URLs are
 * left as they are in PostHog. Removing this resource leaves the settings as they were last
 * applied.
 */
export function createPosthogSettings(): posthog.ProjectSettings {
  return new posthog.ProjectSettings("site", {
    projectId: posthogProjectId,
    sessionRecordingOptIn: true,
    heatmapsOptIn: true,
    autocaptureWebVitalsOptIn: true,
    autocaptureExceptionsOptIn: false,
    // Network timings in replays, without headers or bodies
    capturePerformanceOptIn: true,
    sessionRecordingNetworkPayloadCaptureConfig: { recordHeaders: false, recordBody: false },
  });
}
