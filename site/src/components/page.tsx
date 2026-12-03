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
  /**
   * On small screens, shown to the right of the title, with the introduction underneath both. On
   * larger ones, shown to the left of the title and introduction.
   */
  aside?: ReactNode;
}) {
  const heading = (
    <h1
      className={cn(
        "text-4xl font-bold tracking-tight sm:text-5xl",
        aside && "col-start-1 row-start-1 sm:col-start-2 sm:self-end",
      )}
    >
      {title}
    </h1>
  );
  const introduction = children && (
    <div
      className={cn(
        "mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl",
        aside && "col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:self-start",
      )}
    >
      {children}
    </div>
  );

  if (!aside) {
    return (
      <header className="mb-10 sm:mb-14">
        {heading}
        {introduction}
      </header>
    );
  }

  return (
    <header className="mb-10 grid grid-cols-[1fr_auto] items-center gap-x-6 sm:mb-14 sm:grid-cols-[auto_1fr] sm:gap-x-10">
      <div className="col-start-2 row-start-1 sm:col-start-1 sm:row-span-2">{aside}</div>
      {heading}
      {introduction}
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
