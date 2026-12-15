import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** posthog-js's stored choice, which only means anything once it has started. */
const posthog = vi.hoisted(() => ({
  started: false,
  optedOut: false,
  listeners: new Set<() => void>(),
  start() {
    this.started = true;
    for (const listener of this.listeners) listener();
  },
}));

vi.mock("@/features/flags/posthogClient", () => ({
  recordingState: () => (posthog.started ? !posthog.optedOut : undefined),
  subscribeToRecording: (listener: () => void) => {
    posthog.listeners.add(listener);
    return () => posthog.listeners.delete(listener);
  },
  setRecordingOn: (on: boolean) => {
    posthog.optedOut = !on;
    for (const listener of posthog.listeners) listener();
  },
}));

const { RecordingToggle } = await import("./recordingToggle");

describe("RecordingToggle", () => {
  beforeEach(() => {
    posthog.started = false;
    posthog.optedOut = false;
    posthog.listeners.clear();
  });

  it("shows nothing until PostHog has started, so no choice is made before it can be stored", () => {
    render(<RecordingToggle />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("offers to stop recording a visitor who hasn't opted out", () => {
    render(<RecordingToggle />);
    act(() => posthog.start());

    fireEvent.click(screen.getByRole("button", { name: "Don't record my visits" }));

    expect(posthog.optedOut).toBe(true);
    expect(screen.getByRole("button", { name: "Record my visits" })).toBeInTheDocument();
  });

  it("shows a returning visitor's opt-out once PostHog has read it, and lets them undo it", () => {
    posthog.optedOut = true;
    render(<RecordingToggle />);
    act(() => posthog.start());

    fireEvent.click(screen.getByRole("button", { name: "Record my visits" }));

    expect(posthog.optedOut).toBe(false);
  });
});
