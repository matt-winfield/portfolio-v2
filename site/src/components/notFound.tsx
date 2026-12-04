import { Link, useLocation } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { m } from "@/paraglide/messages.js";

import { PageMessage } from "./errorBoundary";

/** "We can't find this page" with the path and a link home (the router's not-found component). */
export function NotFound() {
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <PageMessage>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1>{m.not_found_heading()}</h1>
          <pre className="whitespace-pre-wrap break-all text-body-lg text-muted-foreground">
            {pathname}
          </pre>
        </div>
        <Link
          to="/"
          className="-ml-1 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{m.not_found_back()}</span>
        </Link>
      </div>
    </PageMessage>
  );
}
