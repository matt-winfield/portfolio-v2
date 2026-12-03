import type { ReactNode } from "react";

import { getErrorMessage } from "@/utils/misc";

/** A full-width message for error and not-found pages. */
export function PageMessage({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-16 text-3xl font-bold tracking-tight sm:text-4xl">
      {children}
    </div>
  );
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
