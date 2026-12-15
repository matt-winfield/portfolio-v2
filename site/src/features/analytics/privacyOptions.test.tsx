import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** posthog-js's stored choice, which only means anything once it has started. */
const posthog = vi.hoisted(() => ({
  started: false,
  optedOut: false,
  listeners: new Set<() => void>(),
  notify() {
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
    posthog.notify();
  },
}));

const { PrivacyOptions } = await import("./privacyOptions");

describe("PrivacyOptions", () => {
  beforeEach(() => {
    posthog.started = true;
    posthog.optedOut = false;
    posthog.listeners.clear();
  });

  it("opens from the footer link with analytics shown as enabled", () => {
    render(<PrivacyOptions />);

    fireEvent.click(screen.getByRole("button", { name: "Privacy options" }));

    expect(screen.getByRole("switch", { name: "Enable analytics" })).toBeChecked();
  });

  it("turns analytics off, and back on", () => {
    render(<PrivacyOptions />);
    fireEvent.click(screen.getByRole("button", { name: "Privacy options" }));
    const toggle = screen.getByRole("switch", { name: "Enable analytics" });

    fireEvent.click(toggle);
    expect(posthog.optedOut).toBe(true);
    expect(toggle).not.toBeChecked();

    fireEvent.click(toggle);
    expect(posthog.optedOut).toBe(false);
    expect(toggle).toBeChecked();
  });

  it("shows a returning visitor's choice once PostHog has read it, and not before", () => {
    posthog.started = false;
    posthog.optedOut = true;
    render(<PrivacyOptions />);
    fireEvent.click(screen.getByRole("button", { name: "Privacy options" }));
    expect(screen.getByRole("switch", { name: "Enable analytics" })).toBeDisabled();

    act(() => {
      posthog.started = true;
      posthog.notify();
    });

    const toggle = screen.getByRole("switch", { name: "Enable analytics" });
    expect(toggle).toBeEnabled();
    expect(toggle).not.toBeChecked();
  });
});
