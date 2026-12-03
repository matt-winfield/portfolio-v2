/** A parallax offset: each axis from -1 to 1, 0 being straight on. */
export interface Offset {
  x: number;
  y: number;
}

/**
 * The offset for a mouse position: how far the pointer is from the photo's centre, relative to
 * half the viewport, so moving across the whole window covers the whole range. It's reversed, so
 * the photo turns towards the pointer.
 */
export function pointerToOffset(
  pointer: { x: number; y: number },
  photo: { left: number; top: number; width: number; height: number },
  viewport: { width: number; height: number },
): Offset {
  const centreX = photo.left + photo.width / 2;
  const centreY = photo.top + photo.height / 2;
  return {
    x: clamp((centreX - pointer.x) / (viewport.width / 2)),
    y: clamp((centreY - pointer.y) / (viewport.height / 2)),
  };
}

/**
 * The offset for a finger dragged over the photo, from its position within the photo. It's
 * reversed, so the photo turns towards the finger.
 */
export function touchToOffset(
  touch: { x: number; y: number },
  photo: { left: number; top: number; width: number; height: number },
): Offset {
  return {
    x: clamp(1 - ((touch.x - photo.left) / photo.width) * 2),
    y: clamp(1 - ((touch.y - photo.top) / photo.height) * 2),
  };
}

/**
 * The offset for the phone's tilt, relative to how it was held at first (`baseline`): gamma is
 * left/right, beta is forwards/backwards, both in degrees. `range` degrees of tilt is the maximum.
 * It's reversed, so the photo turns towards the way the phone tips, like the mouse and touch.
 */
export function orientationToOffset(
  reading: { beta: number; gamma: number },
  baseline: { beta: number; gamma: number },
  range = 20,
): Offset {
  return {
    x: clamp((baseline.gamma - reading.gamma) / range),
    y: clamp((baseline.beta - reading.beta) / range),
  };
}

/** Moves `current` towards `target`, framerate-independently (`dt` in seconds). */
export function ease(current: Offset, target: Offset, dt: number, speed = 6): Offset {
  const t = 1 - Math.exp(-dt * speed);
  return { x: current.x + (target.x - current.x) * t, y: current.y + (target.y - current.y) * t };
}

function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
