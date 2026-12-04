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

/** Autosave after 1.5s without changes. Each save is a request to the CMS Worker */
const autosaveDrafts = { autosave: { interval: 1500 } };

/**
 * Versions with drafts: changes are drafts, off the site, until "Publish". Edits autosave as a draft
 * after a pause, so Live Preview (preview.ts) keeps up; Payload updates one autosave version rather
 * than adding one per save. A document keeps its last 50 versions, which the admin can compare and
 * restore.
 */
export const drafts = { drafts: autosaveDrafts, maxPerDoc: 50 } as const;

/** `drafts` for globals, which take `max` instead of `maxPerDoc` */
export const globalDrafts = { drafts: autosaveDrafts, max: 50 } as const;

/**
 * Admin components for documents with autosaved drafts: the leave warning Payload drops with
 * autosave. Collections put it in `admin.components.edit`, globals in `admin.components.elements`.
 */
export const pendingChangesGuard = {
  beforeDocumentControls: ["/components/PendingChangesGuard#PendingChangesGuard"],
};
