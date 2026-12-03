import { Link } from "@tanstack/react-router";

import type { FlagKey } from "./config";

/** Shown on every page while someone is previewing an opted-in flag (see /beta). */
export function PreviewBadge({ previews }: { previews: FlagKey[] }) {
  return (
    <Link
      to="/beta"
      className="fixed bottom-3 right-3 z-20 rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground shadow-md hover:underline"
      title={`Previewing: ${previews.join(", ")}`}
    >
      {previews.includes("cms-content") ? "CMS preview" : "Preview"}
    </Link>
  );
}
