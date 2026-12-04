import type { PropsWithChildren } from "react";

import { cn } from "@/utils/misc";

// The privacy policy's elements, shared by each language's text (en.tsx, es.tsx)

export const Paragraph = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <p className={cn("my-2", className)}>{children}</p>
);

export const List = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <ul className={cn("list-outside list-disc pl-10", className)}>{children}</ul>
);

export const Heading = ({ children, className }: PropsWithChildren<{ className?: string }>) => {
  return <h1 className={cn(`my-6 text-3xl font-bold`, className)}>{children}</h1>;
};

export const Heading2 = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <h2 className={cn("mb-3 mt-10 text-xl font-bold tracking-tight", className)}>{children}</h2>
);

export const Heading3 = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <h3 className={cn("my-4 text-lg font-bold", className)}>{children}</h3>
);

export const Heading4 = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <h4 className={cn("my-3 text-base font-bold", className)}>{children}</h4>
);

export const Link = ({
  children,
  href,
  className,
}: PropsWithChildren<{ href: string; className?: string }>) => (
  <a href={href} className={cn("text-accent-foreground hover:underline", className)}>
    {children}
  </a>
);
