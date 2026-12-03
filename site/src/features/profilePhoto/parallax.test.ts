// @vitest-environment node
import { ease, orientationToOffset, pointerToOffset, touchToOffset } from "./parallax";

const photo = { left: 100, top: 100, width: 200, height: 200 };
const viewport = { width: 1000, height: 800 };

describe("pointerToOffset", () => {
  it("is zero with the pointer over the photo's centre", () => {
    expect(pointerToOffset({ x: 200, y: 200 }, photo, viewport)).toEqual({ x: 0, y: 0 });
  });

  it("is reversed, scaled by half the viewport, and clamped to -1..1", () => {
    expect(pointerToOffset({ x: 450, y: 0 }, photo, viewport)).toEqual({ x: -0.5, y: 0.5 });
    expect(pointerToOffset({ x: 5000, y: -5000 }, photo, viewport)).toEqual({ x: -1, y: 1 });
  });
});

describe("touchToOffset", () => {
  it("maps the photo's edges to 1 and -1, reversed", () => {
    expect(touchToOffset({ x: 100, y: 300 }, photo)).toEqual({ x: 1, y: -1 });
    expect(touchToOffset({ x: 200, y: 200 }, photo)).toEqual({ x: 0, y: 0 });
  });
});

describe("orientationToOffset", () => {
  const baseline = { beta: 40, gamma: 0 };

  it("is relative to how the phone was first held", () => {
    expect(orientationToOffset({ beta: 40, gamma: 0 }, baseline)).toEqual({ x: 0, y: 0 });
    expect(orientationToOffset({ beta: 50, gamma: -10 }, baseline)).toEqual({ x: 0.5, y: -0.5 });
  });

  it("clamps tilts beyond the range", () => {
    expect(orientationToOffset({ beta: 100, gamma: 90 }, baseline)).toEqual({ x: -1, y: -1 });
  });
});

describe("ease", () => {
  it("moves part of the way, more for a longer frame, and never overshoots", () => {
    const short = ease({ x: 0, y: 0 }, { x: 1, y: -1 }, 1 / 60);
    const long = ease({ x: 0, y: 0 }, { x: 1, y: -1 }, 1);
    expect(short.x).toBeGreaterThan(0);
    expect(long.x).toBeGreaterThan(short.x);
    expect(long.x).toBeLessThan(1);
    expect(long.y).toBeCloseTo(-long.x);
  });
});
