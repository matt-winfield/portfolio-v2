import type { Visitor } from "@/features/flags/visitor";
import { getLocale } from "@/features/i18n/locale";

import { cmsPreviewSource, cmsSource } from "./cmsSource.server";
import { staticSource } from "./staticSource.server";
import type { ContentSource } from "./types";

/**
 * The visitor's content source: the CMS's drafts while they preview (whatever their flags), the CMS
 * when the `cms-content` flag is on for them, otherwise the built-in content (removed once the flag
 * is fully rolled out). There's no fallback: if the CMS fails, the page shows an error. CMS content
 * is in the request's language (paraglideMiddleware, server.ts); the built-in content is English.
 */
export function contentSourceFor(visitor: Visitor): ContentSource {
  if (visitor.preview) {
    return cmsPreviewSource(getLocale());
  }
  return visitor.flags["cms-content"] ? cmsSource(getLocale()) : staticSource;
}
