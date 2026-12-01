import { Link, useLocation } from "@remix-run/react";
import { ChevronLeft } from "lucide-react";

interface NotFoundMessageProps {
  backLinkClassName: string;
}

/** "We can't find this page" with the path and a link home, for 404 error boundaries. */
export function NotFoundMessage({ backLinkClassName }: NotFoundMessageProps) {
  const location = useLocation();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1>We can&apos;t find this page:</h1>
        <pre className="whitespace-pre-wrap break-all text-body-lg">{location.pathname}</pre>
      </div>
      <Link to="/" className={backLinkClassName}>
        <ChevronLeft />
        <span>Back to home</span>
      </Link>
    </div>
  );
}
