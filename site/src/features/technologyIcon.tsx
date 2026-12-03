/**
 * Icon keys are Simple Icons slugs or src/icons/technologies file names; vite/technologyIcons.ts
 * rejects override file names that don't match
 */
export const iconKeyPattern = /^[a-z0-9_-]+$/;

/**
 * A technology's icon, in the accent colour. It's a static file per icon (copied by
 * vite/technologyIcons.ts), drawn as a CSS mask, so icons cost nothing in the JS bundle and only
 * the ones on the page are downloaded.
 */
export function TechnologyIcon({ iconKey }: { iconKey: string }) {
  if (!iconKeyPattern.test(iconKey)) return null;
  const image = `url(/technology-icons/${iconKey}.svg)`;
  return (
    <span
      aria-hidden
      className="inline-block size-[1em] shrink-0 bg-accent-foreground"
      style={{
        maskImage: image,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskImage: image,
        WebkitMaskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
