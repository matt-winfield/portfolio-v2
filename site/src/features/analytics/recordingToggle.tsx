import { useState, useSyncExternalStore } from "react";

import { isRecordingOn, setRecordingOn } from "@/features/flags/posthogClient";
import { m } from "@/paraglide/messages.js";

/**
 * Lets a visitor turn PostHog's session recording off (and back on), from the footer. Rendered
 * only in the browser: whether they opted out is only known there.
 */
export const RecordingToggle = () => {
  const stored = useSyncExternalStore(subscribeToNothing, isRecordingOn, () => undefined);
  const [chosen, setChosen] = useState<boolean>();
  const recording = chosen ?? stored;

  if (recording === undefined) {
    return null;
  }
  return (
    <button
      type="button"
      className="transition-colors hover:text-foreground"
      onClick={() => {
        setRecordingOn(!recording);
        setChosen(!recording);
      }}
    >
      {recording ? m.footer_recording_off() : m.footer_recording_on()}
    </button>
  );
};

/** The choice only changes through this toggle, which tracks it itself. */
function subscribeToNothing(): () => void {
  return () => {};
}
