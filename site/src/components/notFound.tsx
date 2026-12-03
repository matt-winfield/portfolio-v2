import { Link, useLocation } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { PageMessage } from "./errorBoundary";

/** "We can't find this page" with the path and a link home (the router's not-found component). */
export function NotFound() {
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <PageMessage>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1>We can&apos;t find this page:</h1>
          <pre className="whitespace-pre-wrap break-all text-body-lg">{pathname}</pre>
        </div>
        <Link to="/" className="flex items-center gap-1 text-sm">
          <ChevronLeft />
          <span>Back to home</span>
        </Link>
      </div>
    </PageMessage>
  );
}
