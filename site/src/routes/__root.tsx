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
import { LanguageMenu } from "@/features/i18n/languageMenu";
import { getLocale } from "@/features/i18n/locale";
import { NavMenu } from "@/features/navMenu";
import { PreviewBanner } from "@/features/preview/previewBanner";
import { getTheme } from "@/features/themes/theme.functions";
import { ThemeProvider, useTheme } from "@/features/themes/themeProvider";
import { ThemeSwitch } from "@/features/themes/themeSwitcher";
import { m } from "@/paraglide/messages.js";
import fontsStylesheetUrl from "@/styles/fonts.css?url";
import tailwindStylesheetUrl from "@/styles/tailwind.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    const [theme, visitor] = await Promise.all([getTheme(), getVisitor()]);
    return { theme, visitor };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: m.site_title() },
      { name: "description", content: m.site_description() },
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
    <html lang={getLocale()} className={theme}>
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
      {visitor.preview && <PreviewBanner cmsOrigin={visitor.cmsOrigin} />}
    </div>
  );
}

function Header({ isOnIndexPage }: { isOnIndexPage: boolean }) {
  if (isOnIndexPage) {
    return (
      <header className="fixed z-10 w-full py-6">
        <div className="container flex items-center gap-1">
          <ThemeSwitch />
          <LanguageMenu />
        </div>
      </header>
    );
  }
  return (
    // w-screen, not w-full, so the header doesn't resize when the vertical scrollbar appears (a
    // layout shift between pages). The wrapper's overflow-hidden stops that adding a horizontal
    // scrollbar.
    <div className="w-full overflow-hidden">
      <header className="w-screen border-b py-4">
        <NavMenu />
      </header>
    </div>
  );
}
