import type { Access } from "payload";

import { publishedOrPreview } from "./preview";

/** Content is public: the site reads it anonymously over REST. */
export const anyone: Access = () => true;

/** Writes need a signed-in user (GitHub through Cloudflare Access in production). */
export const authenticated: Access = ({ req }) => !!req.user;

/** Public read, signed-in write. */
export const publicContent = {
  read: anyone,
  create: authenticated,
  update: authenticated,
  delete: authenticated,
};

/**
 * Public read of published content only, signed-in write: for collections with drafts. Editors and
 * the site's draft previews also read drafts (preview.ts).
 */
export const draftContent = { ...publicContent, read: publishedOrPreview };

/**
 * Versions with drafts: "Save draft" keeps changes off the site until "Publish". A document keeps
 * its last 50 versions, which the admin can compare and restore.
 */
export const drafts = { drafts: true, maxPerDoc: 50 } as const;

/** `drafts` for globals, which take `max` instead of `maxPerDoc` */
export const globalDrafts = { drafts: true, max: 50 } as const;
