import { useLocation } from "@tanstack/react-router";

/**
 * Shown on every page in preview mode, so drafts are never mistaken for the live site. Exiting is a
 * full page load (/preview is a server route), which clears the preview cookie.
 */
export function PreviewBanner() {
  const href = useLocation({ select: (location) => location.href });
  return (
    <aside
      aria-label="Draft preview"
      className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-medium text-black shadow-md"
    >
      Previewing drafts
      <a
        href={`/preview?${new URLSearchParams({ exit: "", path: href })}`}
        className="underline underline-offset-2 hover:no-underline"
      >
        Exit preview
      </a>
    </aside>
  );
}
