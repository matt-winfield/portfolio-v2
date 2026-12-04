"use client";

import { LeaveWithoutSaving } from "@payloadcms/ui";

/**
 * Warns before leaving a document with changes that aren't saved yet. Payload turns its own warning
 * off when drafts autosave, but an edit only autosaves after a pause (access.ts), and a failed
 * autosave leaves it unsaved: the form stays "modified" until a save succeeds, so this warns in
 * exactly those cases. Added to each draft collection and global (`pendingChangesGuard`).
 */
export function PendingChangesGuard() {
  return <LeaveWithoutSaving />;
}
