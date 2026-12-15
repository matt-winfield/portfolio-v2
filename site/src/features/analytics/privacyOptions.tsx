import { useId, useSyncExternalStore } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  recordingState,
  setRecordingOn,
  subscribeToRecording,
} from "@/features/flags/posthogClient";
import { m } from "@/paraglide/messages.js";

/**
 * The footer's "Privacy options" link, which opens a dialog where a visitor turns PostHog's
 * analytics on or off. The switch waits for posthog-js to start, which is when it reads the
 * visitor's stored choice and can store a new one.
 */
export const PrivacyOptions = () => {
  const switchId = useId();
  const enabled = useSyncExternalStore(subscribeToRecording, recordingState, () => undefined);

  return (
    <Dialog>
      <DialogTrigger className="transition-colors hover:text-foreground">
        {m.footer_privacy_options()}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{m.footer_privacy_options()}</DialogTitle>
          <DialogDescription>{m.privacy_options_description()}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={switchId} className="text-sm font-medium">
            {m.privacy_options_analytics()}
          </label>
          <Switch
            id={switchId}
            checked={enabled ?? false}
            disabled={enabled === undefined}
            onCheckedChange={setRecordingOn}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
