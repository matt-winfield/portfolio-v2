import type { ReactNode } from "react";

import { getErrorMessage } from "@/utils/misc";

/** A full-width message for error and not-found pages. */
export function PageMessage({ children }: { children: ReactNode }) {
  return <div className="container flex items-center justify-center p-20 text-h2">{children}</div>;
}

/** Shown when a route fails to load or render (the router's default error component). */
export function GeneralErrorBoundary({ error }: { error: unknown }) {
  if (typeof document !== "undefined") {
    console.error(error);
  }
  return (
    <PageMessage>
      <p>{getErrorMessage(error)}</p>
    </PageMessage>
  );
}
