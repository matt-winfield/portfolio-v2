import { MDXProvider } from "@mdx-js/react";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import { posthog } from "posthog-js";
import { type ReactNode, useEffect } from "react";

import { mdxComponents } from "@/components/mdx";
import { PreviewBadge } from "@/features/flags/previewBadge";
import { initPosthog } from "@/features/flags/posthogClient";
import { getVisitor } from "@/features/flags/visitor.functions";
import { Footer } from "@/features/footer";
import { NavMenu } from "@/features/navMenu";
import { getTheme } from "@/features/themes/theme.functions";
import { ThemeProvider, useTheme } from "@/features/themes/themeProvider";
import { ThemeSwitch } from "@/features/themes/themeSwitcher";
import fontsStylesheetUrl from "@/styles/fonts.css?url";
import tailwindStylesheetUrl from "@/styles/tailwind.css?url";
import { cn } from "@/utils/misc";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    const [theme, visitor] = await Promise.all([getTheme(), getVisitor()]);
    return { theme, visitor };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Matt Winfield | Digital Portfolio" },
      { name: "description", content: "Matt Winfield's digital portfolio" },
    ],
    links: [
      { rel: "stylesheet", href: tailwindStylesheetUrl },
      { rel: "stylesheet", href: fontsStylesheetUrl },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "64x64", href: "/favicon-64.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/favicon-180.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon-512.png" },
    ],
    scripts: [
      // Plausible, through the site's own proxy (routes/pl.$.ts)
      {
        defer: true,
        "data-domain": "matt-winfield.com",
        "data-api": "/pl/api/event",
        src: "/pl/js/script.js",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: App,
});

function RootDocument({ children }: { children: ReactNode }) {
  const { theme } = Route.useLoaderData();
  return (
    <ThemeProvider initialTheme={theme}>
      <Html>{children}</Html>
    </ThemeProvider>
  );
}

function Html({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <html lang="en" className={theme}>
      <head>
        <HeadContent />
      </head>
      <body>
        <MDXProvider components={mdxComponents}>{children}</MDXProvider>
        <Scripts />
      </body>
    </html>
  );
}

function App() {
  const { visitor } = Route.useLoaderData();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isOnIndexPage = pathname === "/";

  useEffect(() => {
    initPosthog(visitor.flags, visitor.distinctId);
    // Once per page load: the ID and flags only change on a full reload
    // oxlint-disable-next-line react/exhaustive-deps
  }, []);

  useEffect(() => {
    posthog.capture("$pageview");
  }, [pathname]);

  return (
    <div className="flex min-h-full flex-col justify-between">
      <Header isOnIndexPage={isOnIndexPage} />
      <div className="flex-1 basis-[1px]">
        <Outlet />
      </div>
      {!isOnIndexPage && <Footer />}
      {visitor.previews.length > 0 && <PreviewBadge previews={visitor.previews} />}
    </div>
  );
}

function Header({ isOnIndexPage }: { isOnIndexPage: boolean }) {
  return (
    <div className="w-full overflow-hidden">
      <header
        // w-screen, not w-full, so the header doesn't resize when the vertical scrollbar appears
        // (a layout shift between pages). The container's overflow-hidden stops that from adding a
        // horizontal scrollbar.
        className={cn(isOnIndexPage && "fixed", "z-10 flex w-screen items-center py-6")}
      >
        <nav
          className={cn("flex flex-1 items-center justify-between", isOnIndexPage && "container")}
        >
          {isOnIndexPage && <ThemeSwitch />}
          <div className="mx-3 min-w-0 flex-1">{!isOnIndexPage && <NavMenu />}</div>
          <div></div>
        </nav>
      </header>
    </div>
  );
}
