import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/**
 * Live Preview: in preview mode inside the CMS's Live Preview panel (or the window it opens with
 * "Open in new window"), refetches the page's content each time the editor saves (drafts autosave, cms/src/access.ts). Payload's protocol, from
 * @payloadcms/ui's LivePreview (the site doesn't use Payload's own client package, which merges
 * unsaved data in the browser; this site renders content on the server):
 * - the page posts `{ type: "payload-live-preview", ready: true }` to the CMS window (its opener, or
 *   its parent when it's in the panel), as Payload's own `ready` helper does;
 * - after every save, the CMS posts `{ type: "payload-document-event" }` back.
 */
export function useLivePreviewRefresh(cmsOrigin: string | undefined) {
  const queryClient = useQueryClient();
  useEffect(() => {
    const cms = window.opener ?? (window.parent === window ? undefined : window.parent);
    if (!cmsOrigin || !cms) {
      return;
    }
    const onMessage = (event: MessageEvent) => {
      if (isSaveMessage(event, cmsOrigin)) {
        // Drafts aren't cached (cmsSource.server.ts), so this gets the save just made
        void queryClient.invalidateQueries();
      }
    };
    window.addEventListener("message", onMessage);
    (cms as Window).postMessage({ type: "payload-live-preview", ready: true }, cmsOrigin);
    return () => window.removeEventListener("message", onMessage);
  }, [cmsOrigin, queryClient]);
}

/** True for the CMS's "document saved" message. Exported for tests. */
export function isSaveMessage(
  event: { origin: string; data: unknown },
  cmsOrigin: string,
): boolean {
  return (
    event.origin === cmsOrigin &&
    typeof event.data === "object" &&
    event.data !== null &&
    (event.data as { type?: unknown }).type === "payload-document-event"
  );
}
