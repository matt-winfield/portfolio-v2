import { type RefObject, useEffect, useSyncExternalStore } from "react";

import { createDepthRenderer, type DepthRenderer } from "./depthRenderer";
import { ease, type Offset, orientationToOffset, pointerToOffset, touchToOffset } from "./parallax";

const DEPTH_MAP_URL = "/images/profile-depth.webp";
/** The most the photo tilts, in degrees, on top of the depth shift */
const MAX_TILT = 4;
/** After this long without input, the photo drifts gently by itself */
const IDLE_AFTER_MS = 1500;

interface Refs {
  wrapperRef: RefObject<HTMLDivElement | null>;
  imageRef: RefObject<HTMLImageElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** True once the canvas is drawing (it can then replace the image), false if it stops */
  onReadyChange: (ready: boolean) => void;
}

/**
 * Drives the depth effect for DepthPhoto: loads the depth map once the page is idle, then redraws
 * the canvas while the photo is on screen, easing towards the latest input.
 *
 * - Mouse: anywhere in the window, relative to the photo's centre
 * - Phone tilt: where `deviceorientation` works without asking (Android); iOS needs a permission
 *   prompt, which we don't show
 * - Touch: a finger dragged over the photo
 * - Nothing: a slow, small drift
 */
export function useDepthParallax({ wrapperRef, imageRef, canvasRef, onReadyChange }: Refs) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !image || !canvas) return;
    // Turning reduced motion on reruns this effect: the cleanup stops everything first
    if (reducedMotion) return;

    let renderer: DepthRenderer | null = null;
    let cancelled = false;
    let frame = 0;
    let visible = false;
    let lastFrameTime = 0;
    let lastInputTime = 0;
    let target: Offset = { x: 0, y: 0 };
    let current: Offset = { x: 0, y: 0 };
    let baseline: { beta: number; gamma: number } | undefined;
    const cleanups: (() => void)[] = [];
    const listen = <E extends Event>(
      source: EventTarget,
      type: string,
      listener: (event: E) => void,
      options: AddEventListenerOptions = { passive: true },
    ) => {
      const handler = listener as EventListener;
      source.addEventListener(type, handler, options);
      cleanups.push(() => source.removeEventListener(type, handler));
    };

    const setTarget = (offset: Offset) => {
      target = offset;
      lastInputTime = performance.now();
      start();
    };

    const tick = (time: number) => {
      frame = 0;
      if (!renderer || !visible || document.hidden) return;
      const dt = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.1) : 0;
      lastFrameTime = time;
      const idle = time - lastInputTime > IDLE_AFTER_MS;
      const goal = idle
        ? { x: Math.sin(time / 1100) * 0.7, y: Math.cos(time / 1500) * 0.45 }
        : target;
      current = ease(current, goal, dt);
      renderer.render(current);
      wrapper.style.transform = `perspective(700px) rotateY(${current.x * MAX_TILT}deg) rotateX(${-current.y * MAX_TILT}deg)`;
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame && renderer && visible && !document.hidden) {
        lastFrameTime = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = wrapper.getBoundingClientRect();
      renderer?.resize(Math.round(width * ratio), Math.round(height * ratio));
      renderer?.render(current);
    };

    const begin = async () => {
      await whenLoaded(image);
      await whenIdle();
      const depthMap = new Image();
      depthMap.src = DEPTH_MAP_URL;
      await depthMap.decode();
      if (cancelled) return;
      renderer = createDepthRenderer(canvas, image, depthMap);
      if (!renderer) return;

      resize();
      onReadyChange(true);

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(wrapper);
      cleanups.push(() => resizeObserver.disconnect());

      const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) start();
        else stop();
      });
      intersectionObserver.observe(wrapper);
      cleanups.push(() => intersectionObserver.disconnect());

      listen<PointerEvent>(window, "pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        setTarget(
          pointerToOffset({ x: event.clientX, y: event.clientY }, wrapper.getBoundingClientRect(), {
            width: window.innerWidth,
            height: window.innerHeight,
          }),
        );
      });
      listen<PointerEvent>(wrapper, "pointermove", (event) => {
        if (event.pointerType === "mouse") return;
        setTarget(
          touchToOffset({ x: event.clientX, y: event.clientY }, wrapper.getBoundingClientRect()),
        );
      });
      if (!needsOrientationPermission()) {
        listen<DeviceOrientationEvent>(window, "deviceorientation", (event) => {
          if (event.beta === null || event.gamma === null) return;
          const reading = { beta: event.beta, gamma: event.gamma };
          baseline ??= reading;
          setTarget(orientationToOffset(reading, baseline));
        });
      }
      listen(document, "visibilitychange", () => start());
      listen(
        canvas,
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          stop();
          renderer = null;
          onReadyChange(false);
        },
        { passive: false },
      );
    };

    begin().catch(() => {
      // The plain image stays; the effect is only decoration
    });

    return () => {
      cancelled = true;
      stop();
      for (const cleanup of cleanups) cleanup();
      renderer?.destroy();
      wrapper.style.transform = "";
      onReadyChange(false);
    };
  }, [wrapperRef, imageRef, canvasRef, onReadyChange, reducedMotion]);
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Whether the visitor asks for reduced motion, kept up to date. False on the server. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(reducedMotionQuery);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** iOS only gives orientation readings after a permission prompt, which we don't show. */
function needsOrientationPermission(): boolean {
  return (
    typeof DeviceOrientationEvent !== "undefined" &&
    "requestPermission" in DeviceOrientationEvent &&
    typeof DeviceOrientationEvent.requestPermission === "function"
  );
}

async function whenLoaded(image: HTMLImageElement): Promise<void> {
  if (!image.complete) {
    await new Promise((resolve, reject) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", reject, { once: true });
    });
  }
  await image.decode();
}

async function whenIdle(): Promise<void> {
  if (document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  }
  await new Promise((resolve) =>
    "requestIdleCallback" in window
      ? requestIdleCallback(resolve, { timeout: 2000 })
      : setTimeout(resolve, 200),
  );
}
