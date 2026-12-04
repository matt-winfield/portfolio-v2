import { useLocation } from "@tanstack/react-router";

import { m } from "@/paraglide/messages.js";

import { useLivePreviewRefresh } from "./liveRefresh";

/**
 * Shown on every page in preview mode, so drafts are never mistaken for the live site. Exiting is a
 * full page load (/preview is a server route), which clears the preview cookie. Inside the CMS's
 * Live Preview panel, it also refreshes the page's content after each save.
 */
export function PreviewBanner({ cmsOrigin }: { cmsOrigin: string | undefined }) {
  useLivePreviewRefresh(cmsOrigin);
  const href = useLocation({ select: (location) => location.href });
  return (
    <aside
      aria-label={m.preview_banner_label()}
      className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-medium text-black shadow-md"
    >
      {m.preview_banner_text()}
      <a
        href={`/preview?${new URLSearchParams({ exit: "", path: href })}`}
        className="underline underline-offset-2 hover:no-underline"
      >
        {m.preview_banner_exit()}
      </a>
    </aside>
  );
}
