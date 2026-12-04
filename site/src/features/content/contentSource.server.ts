import type { Visitor } from "@/features/flags/visitor";

import { cmsPreviewSource, cmsSource } from "./cmsSource.server";
import { staticSource } from "./staticSource.server";
import type { ContentSource } from "./types";

/**
 * The visitor's content source: the CMS's drafts while they preview (whatever their flags), the CMS
 * when the `cms-content` flag is on for them, otherwise the built-in content (removed once the flag
 * is fully rolled out). There's no fallback: if the CMS fails, the page shows an error.
 */
export function contentSourceFor(visitor: Visitor): ContentSource {
  if (visitor.preview) {
    return cmsPreviewSource;
  }
  return visitor.flags["cms-content"] ? cmsSource : staticSource;
}
