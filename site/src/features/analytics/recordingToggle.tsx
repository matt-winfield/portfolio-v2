import { useSyncExternalStore } from "react";

import {
  recordingState,
  setRecordingOn,
  subscribeToRecording,
} from "@/features/flags/posthogClient";
import { m } from "@/paraglide/messages.js";

/**
 * Lets a visitor turn PostHog's session recording off (and back on), from the footer. Shown once
 * posthog-js has started in the browser: only then is their stored choice known, and only then
 * can a new one be stored.
 */
export const RecordingToggle = () => {
  const recording = useSyncExternalStore(subscribeToRecording, recordingState, () => undefined);

  if (recording === undefined) {
    return null;
  }
  return (
    <button
      type="button"
      className="transition-colors hover:text-foreground"
      onClick={() => setRecordingOn(!recording)}
    >
      {recording ? m.footer_recording_off() : m.footer_recording_on()}
    </button>
  );
};
