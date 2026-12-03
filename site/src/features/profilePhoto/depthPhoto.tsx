import { useRef, useState } from "react";

import { cn } from "@/utils/misc";

import { useDepthParallax } from "./useDepthParallax";

interface DepthPhotoProps {
  /** Size and position; the photo fills it */
  className?: string;
  /** The `sizes` attribute: how wide the photo is shown, so the browser picks the right file */
  sizes: string;
  /** Load it straight away (above the fold) rather than lazily */
  priority?: boolean;
}

/**
 * My photo in a circle. Where WebGL is available (and reduced motion isn't asked for), a depth map
 * makes it subtly 3D: it shifts with the mouse, the phone's tilt, or a finger dragged over it.
 * The plain image is shown first and stays underneath, for screen readers and as the fallback.
 */
export function DepthPhoto({ className, sizes, priority = false }: DepthPhotoProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useDepthParallax({ wrapperRef, imageRef, canvasRef, onReadyChange: setReady });

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative aspect-square shrink-0 overflow-hidden rounded-full",
        // Dragging over the photo moves it, so it mustn't scroll the page; the plain image can
        ready && "touch-none",
        className,
      )}
    >
      <picture>
        <source
          type="image/avif"
          srcSet="/images/profile-416.avif 416w, /images/profile-768.avif 768w"
          sizes={sizes}
        />
        <source
          type="image/webp"
          srcSet="/images/profile-416.webp 416w, /images/profile-768.webp 768w"
          sizes={sizes}
        />
        <img
          ref={imageRef}
          src="/images/profile-416.webp"
          width={416}
          height={416}
          alt="Matt Winfield"
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="h-full w-full object-cover"
        />
      </picture>
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-700",
          ready ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
