import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const recording = vi.hoisted(() => ({ on: true }));

vi.mock("@/features/flags/posthogClient", () => ({
  isRecordingOn: () => recording.on,
  setRecordingOn: (on: boolean) => {
    recording.on = on;
  },
}));

const { RecordingToggle } = await import("./recordingToggle");

describe("RecordingToggle", () => {
  beforeEach(() => {
    recording.on = true;
  });

  it("offers to stop recording a visitor who hasn't opted out", () => {
    render(<RecordingToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Don't record my visits" }));

    expect(recording.on).toBe(false);
    expect(screen.getByRole("button", { name: "Record my visits" })).toBeInTheDocument();
  });

  it("offers to record again a visitor who opted out", () => {
    recording.on = false;
    render(<RecordingToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Record my visits" }));

    expect(recording.on).toBe(true);
  });
});
