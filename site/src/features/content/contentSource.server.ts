import type { Visitor } from "@/features/flags/visitor";
import { getLocale } from "@/features/i18n/locale";

import { cmsPreviewSource, cmsSource } from "./cmsSource.server";
import type { ContentSource } from "./types";

/**
 * The visitor's content source: the CMS's drafts while they preview, otherwise its published
 * content. In the request's language (paraglideMiddleware, server.ts). There's no fallback: if the
 * CMS fails, the page shows an error.
 */
export function contentSourceFor(visitor: Visitor): ContentSource {
  return visitor.preview ? cmsPreviewSource(getLocale()) : cmsSource(getLocale());
}
