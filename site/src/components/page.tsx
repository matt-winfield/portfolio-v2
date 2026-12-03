import type { ReactNode } from "react";

import { cn } from "@/utils/misc";

/** A page's content column: left-aligned, with a comfortable reading width. */
export function Page({
  children,
  wide = false,
  className,
}: {
  children: ReactNode;
  /** For layouts that need more room than a column of text (projects, about) */
  wide?: boolean;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "mx-auto w-full px-5 pt-10 sm:pt-16",
        wide ? "max-w-5xl" : "max-w-3xl",
        className,
      )}
    >
      {children}
    </main>
  );
}

/** A page's title, with an optional introduction underneath and something beside them. */
export function PageHeader({
  title,
  children,
  aside,
}: {
  title: ReactNode;
  children?: ReactNode;
  /** Shown before the title and introduction: above them on small screens, beside them otherwise */
  aside?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-center sm:gap-10">
      {aside}
      <div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {children && (
          <div className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

/** A heading for a section of a page, e.g. "Experience" on the about page. */
export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </h2>
  );
}
