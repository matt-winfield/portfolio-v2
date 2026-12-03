import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@remix-run/node";
import { RemixServer, useRouteError, useParams, isRouteErrorResponse, Link as Link$1, NavLink, useLoaderData, useMatches, useOutlet, useLocation, Meta, Links, ScrollRestoration, Scripts, Outlet } from "@remix-run/react";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { MDXProvider, useMDXComponents } from "@mdx-js/react";
import { LinkIcon, MoonIcon, SunIcon, ChevronLeft } from "lucide-react";
import { posthog } from "posthog-js";
import * as React from "react";
import { useState, useRef, useEffect, createContext, useContext, forwardRef } from "react";
import { extendTailwindMerge } from "tailwind-merge";
import { clsx } from "clsx";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import cookie from "cookie";
import { motion, useAnimate, useMotionValue, useMotionTemplate, easeInOut } from "framer-motion";
import { DateTime } from "luxon";
import { format } from "date-fns";
const ABORT_DELAY = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, remixContext, loadContext) {
  return isbot(request.headers.get("user-agent") || "") ? handleBotRequest(request, responseStatusCode, responseHeaders, remixContext) : handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext);
}
function handleBotRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(RemixServer, { context: remixContext, url: request.url, abortDelay: ABORT_DELAY }),
      {
        onAllReady() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
function handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(RemixServer, { context: remixContext, url: request.url, abortDelay: ABORT_DELAY }),
      {
        onShellReady() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest
}, Symbol.toStringTag, { value: "Module" }));
const extendedTheme = {
  colors: {
    border: "hsl(var(--border))",
    input: {
      DEFAULT: "hsl(var(--input))",
      invalid: "hsl(var(--input-invalid))"
    },
    ring: {
      DEFAULT: "hsl(var(--ring))",
      invalid: "hsl(var(--foreground-danger))"
    },
    background: "hsl(var(--background))",
    foreground: {
      DEFAULT: "hsl(var(--foreground))",
      danger: "hsl(var(--foreground-danger))"
    },
    primary: {
      DEFAULT: "hsl(var(--primary))",
      foreground: "hsl(var(--primary-foreground))"
    },
    secondary: {
      DEFAULT: "hsl(var(--secondary))",
      foreground: "hsl(var(--secondary-foreground))"
    },
    destructive: {
      DEFAULT: "hsl(var(--destructive))",
      foreground: "hsl(var(--destructive-foreground))"
    },
    muted: {
      DEFAULT: "hsl(var(--muted))",
      foreground: "hsl(var(--muted-foreground))"
    },
    accent: {
      DEFAULT: "hsl(var(--accent))",
      foreground: "hsl(var(--accent-foreground))"
    },
    popover: {
      DEFAULT: "hsl(var(--popover))",
      foreground: "hsl(var(--popover-foreground))"
    },
    card: {
      DEFAULT: "hsl(var(--card))",
      foreground: "hsl(var(--card-foreground))"
    }
  },
  borderRadius: {
    lg: "var(--radius)",
    md: "calc(var(--radius) - 2px)",
    sm: "calc(var(--radius) - 4px)"
  },
  fontSize: {
    // 1rem = 16px
    /** 80px size / 84px high / bold */
    mega: ["5rem", { lineHeight: "5.25rem", fontWeight: "700" }],
    /** 56px size / 62px high / bold */
    h1: ["3.5rem", { lineHeight: "3.875rem", fontWeight: "700" }],
    /** 40px size / 48px high / bold */
    h2: ["2.5rem", { lineHeight: "3rem", fontWeight: "700" }],
    /** 32px size / 36px high / bold */
    h3: ["2rem", { lineHeight: "2.25rem", fontWeight: "700" }],
    /** 28px size / 36px high / bold */
    h4: ["1.75rem", { lineHeight: "2.25rem", fontWeight: "700" }],
    /** 24px size / 32px high / bold */
    h5: ["1.5rem", { lineHeight: "2rem", fontWeight: "700" }],
    /** 16px size / 20px high / bold */
    h6: ["1rem", { lineHeight: "1.25rem", fontWeight: "700" }],
    /** 32px size / 36px high / normal */
    "body-2xl": ["2rem", { lineHeight: "2.25rem" }],
    /** 28px size / 36px high / normal */
    "body-xl": ["1.75rem", { lineHeight: "2.25rem" }],
    /** 24px size / 32px high / normal */
    "body-lg": ["1.5rem", { lineHeight: "2rem" }],
    /** 20px size / 28px high / normal */
    "body-md": ["1.25rem", { lineHeight: "1.75rem" }],
    /** 16px size / 20px high / normal */
    "body-sm": ["1rem", { lineHeight: "1.25rem" }],
    /** 14px size / 18px high / normal */
    "body-xs": ["0.875rem", { lineHeight: "1.125rem" }],
    /** 12px size / 16px high / normal */
    "body-2xs": ["0.75rem", { lineHeight: "1rem" }],
    /** 18px size / 24px high / semibold */
    caption: ["1.125rem", { lineHeight: "1.5rem", fontWeight: "600" }],
    /** 12px size / 16px high / bold */
    button: ["0.75rem", { lineHeight: "1rem", fontWeight: "700" }]
  },
  animation: {
    "accordion-down": "accordion-down 0.2s ease-out",
    "accordion-up": "accordion-up 0.2s ease-out"
  }
};
function formatColors() {
  const colors = [];
  for (const [key, color] of Object.entries(extendedTheme.colors)) {
    if (typeof color === "string") {
      colors.push(key);
    } else {
      const colorGroup = Object.keys(color).map((subKey) => subKey === "DEFAULT" ? "" : subKey);
      colors.push({ [key]: colorGroup });
    }
  }
  return colors;
}
const customTwMerge = extendTailwindMerge({
  extend: {
    theme: {
      colors: formatColors(),
      borderRadius: Object.keys(extendedTheme.borderRadius)
    },
    classGroups: {
      "font-size": [
        {
          text: Object.keys(extendedTheme.fontSize)
        }
      ],
      animate: [
        {
          animate: Object.keys(extendedTheme.animation)
        }
      ]
    }
  }
});
function cn(...inputs) {
  return customTwMerge(clsx(inputs));
}
function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  console.error("Unable to get error message for error", error);
  return "Unknown Error";
}
const useImageFadeIn = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef(null);
  useEffect(() => {
    var _a;
    if ((_a = imageRef.current) == null ? void 0 : _a.complete) {
      setImageLoaded(true);
    }
  }, []);
  const onLoad = () => {
    setImageLoaded(true);
  };
  const imageClasses = cn("transition-opacity", !imageLoaded && "opacity-0");
  return {
    imageRef,
    imageClasses,
    props: {
      onLoad
    }
  };
};
function GeneralErrorBoundary({
  defaultStatusHandler = ({ error }) => /* @__PURE__ */ jsxs("p", { children: [
    error.status,
    " ",
    JSON.stringify(error.data)
  ] }),
  statusHandlers: statusHandlers2,
  unexpectedErrorHandler = (error) => /* @__PURE__ */ jsx("p", { children: getErrorMessage(error) })
}) {
  const error = useRouteError();
  const params = useParams();
  if (typeof document !== "undefined") {
    console.error(error);
  }
  return /* @__PURE__ */ jsx("div", { className: "container flex items-center justify-center p-20 text-h2", children: isRouteErrorResponse(error) ? ((statusHandlers2 == null ? void 0 : statusHandlers2[error.status]) ?? defaultStatusHandler)({
    error,
    params
  }) : unexpectedErrorHandler(error) });
}
function generateHeaderId(children) {
  if (!children) return "";
  let text = "";
  if (typeof children === "string") {
    text = children;
  } else if (Array.isArray(children)) {
    text = children.map((child) => typeof child === "string" ? child : "").join("");
  } else if (typeof children === "object" && children !== null && "props" in children) {
    text = String(children);
  }
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
function scrollToHash(id) {
  window.history.pushState(null, "", `#${id}`);
  const element = document.getElementById(id);
  if (element) {
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({
      top: elementPosition,
      behavior: "smooth"
    });
  }
}
function createLinkableHeader(Component) {
  return function LinkableHeader({
    className,
    children,
    ...props
  }) {
    const id = generateHeaderId(children);
    const handleClick = () => {
      if (id) {
        scrollToHash(id);
      }
    };
    const componentProps = {
      id,
      className: `${className} group cursor-pointer hover:text-accent-foreground`,
      onClick: handleClick,
      ...props
    };
    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      /* @__PURE__ */ jsxs(Component, { ...componentProps, children: [
        children,
        id && /* @__PURE__ */ jsx("span", { className: "ml-2 opacity-0 transition-opacity group-hover:opacity-50", children: /* @__PURE__ */ jsx(LinkIcon, { className: "inline-block h-4 w-4 -translate-y-0.5" }) })
      ] })
    );
  };
}
const LinkableH1 = createLinkableHeader("h1");
const LinkableH2 = createLinkableHeader("h2");
const LinkableH3 = createLinkableHeader("h3");
const LinkableH4 = createLinkableHeader("h4");
const LinkableH5 = createLinkableHeader("h5");
const LinkableH6 = createLinkableHeader("h6");
const mdxComponents = {
  h1: (props) => /* @__PURE__ */ jsx(LinkableH1, { className: "mb-4 mt-10 text-4xl font-bold", ...props }),
  h2: (props) => /* @__PURE__ */ jsx(LinkableH2, { className: "mb-4 mt-10 text-3xl font-bold", ...props }),
  h3: (props) => /* @__PURE__ */ jsx(LinkableH3, { className: "mb-4 mt-8 text-2xl font-bold", ...props }),
  h4: (props) => /* @__PURE__ */ jsx(LinkableH4, { className: "mb-3 mt-6 text-xl font-bold", ...props }),
  h5: (props) => /* @__PURE__ */ jsx(LinkableH5, { className: "mb-2 mt-6 font-bold", ...props }),
  h6: (props) => /* @__PURE__ */ jsx(LinkableH6, { className: "mb-1 mt-6 font-semibold", ...props }),
  p: (props) => /* @__PURE__ */ jsx("p", { className: "my-2", ...props }),
  a: (props) => /* @__PURE__ */ jsx("a", { className: "text-accent-foreground hover:underline", ...props }),
  ul: (props) => /* @__PURE__ */ jsx("ul", { className: "list-inside list-disc pl-10", ...props }),
  ol: (props) => /* @__PURE__ */ jsx("ol", { className: "list-inside list-decimal pl-10", ...props }),
  li: (props) => /* @__PURE__ */ jsx("li", { className: "my-2", ...props }),
  blockquote: (props) => /* @__PURE__ */ jsx("blockquote", { className: "mx-4 my-8 border-l-4 border-gray-300 pl-2", ...props }),
  pre: (props) => /* @__PURE__ */ jsx("pre", { className: "max-w-full overflow-x-auto rounded-lg bg-card text-foreground", ...props }),
  code: (props) => /* @__PURE__ */ jsx("code", { className: "w-fit rounded-lg bg-card p-1 text-foreground", ...props }),
  img: (props) => /* @__PURE__ */ jsx("div", { className: "m-2 flex w-full items-center justify-center", children: /* @__PURE__ */ jsx("img", { className: "max-h-[500px] w-auto", ...props }) })
};
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx(Comp, { className: cn(buttonVariants({ variant, size, className })), ref, ...props });
  }
);
Button.displayName = "Button";
const THEME_COOKIE_NAME = "theme";
const DEFAULT_THEME = "dark";
const VALID_THEMES = ["light", "dark"];
function getTheme(request) {
  var _a;
  const cookieHeader = request.headers.get("cookie");
  const cookies = cookie.parse(cookieHeader || "");
  const parsed = (_a = cookies[THEME_COOKIE_NAME]) == null ? void 0 : _a.toLowerCase();
  if (!parsed || !VALID_THEMES.includes(parsed)) {
    return DEFAULT_THEME;
  }
  return parsed;
}
function setThemeCookie(theme) {
  return cookie.serialize(THEME_COOKIE_NAME, theme, { path: "/" });
}
const ThemeContext = createContext(null);
const ThemeProvider = ({ children, initialTheme }) => {
  const [theme, setThemeState] = useState(initialTheme);
  const setTheme = (newTheme) => {
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    document.cookie = setThemeCookie(newTheme);
    setThemeState(newTheme);
  };
  return /* @__PURE__ */ jsx(
    ThemeContext.Provider,
    {
      value: {
        theme,
        setTheme
      },
      children
    }
  );
};
const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
const ThemeSwitch = () => {
  const { theme, setTheme } = useTheme();
  const nextTheme = theme === "light" ? "dark" : "light";
  const modeLabel = {
    light: /* @__PURE__ */ jsx(SunIcon, { children: "Light" }),
    dark: /* @__PURE__ */ jsx(MoonIcon, { children: "Dark" })
  };
  const onClick = () => {
    setTheme(nextTheme);
  };
  return /* @__PURE__ */ jsx(Button, { onClick, variant: "ghost", size: "sm", children: modeLabel[theme] });
};
const Footer = () => {
  return /* @__PURE__ */ jsxs("div", { className: "mb-2 mt-10 flex flex-col items-center justify-between gap-2 px-5 text-muted-foreground sm:flex-row", children: [
    /* @__PURE__ */ jsx("div", { className: "flex items-center gap-5", children: /* @__PURE__ */ jsx(Link$1, { to: "/privacy-policy", className: "transition-colors hover:text-accent-foreground", children: "Privacy Policy" }) }),
    /* @__PURE__ */ jsx("div", { className: "flex items-center gap-5", children: /* @__PURE__ */ jsx(ThemeSwitch, {}) })
  ] });
};
const StyledNavLink = ({ children, ...props }) => /* @__PURE__ */ jsx(NavLink, { className: "relative px-4 py-2", ...props, children: ({ isActive }) => /* @__PURE__ */ jsxs(Fragment, { children: [
  children,
  isActive && /* @__PURE__ */ jsx(
    motion.div,
    {
      layoutId: "nav-highlight",
      style: { borderRadius: 9999 },
      transition: { duration: 0.2 },
      className: "absolute left-0 top-0 -z-10 h-full w-full bg-accent-foreground dark:z-10 dark:bg-primary dark:mix-blend-difference"
    }
  )
] }) });
const NavMenu = () => {
  return /* @__PURE__ */ jsxs(
    motion.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      className: "flex w-full flex-wrap items-center justify-center gap-3 sm:gap-5",
      children: [
        /* @__PURE__ */ jsx(StyledNavLink, { to: "/", children: "Home" }),
        /* @__PURE__ */ jsx(StyledNavLink, { to: "/blog", children: "Blog" }),
        /* @__PURE__ */ jsx(StyledNavLink, { to: "/about", children: "About" }),
        /* @__PURE__ */ jsx(StyledNavLink, { to: "/projects", children: "Projects" }),
        /* @__PURE__ */ jsx(StyledNavLink, { to: "/skills", children: "Skills" })
      ]
    }
  );
};
const fontsStylesheetUrl = "/assets/fonts-DeDHe4EJ.css";
const tailwindStylesheetUrl = "/assets/tailwind-CgrMoPmV.css";
const links$1 = () => {
  return [
    { rel: "stylesheet", href: tailwindStylesheetUrl, as: "style" },
    { rel: "stylesheet", href: fontsStylesheetUrl, as: "style" }
  ].filter(Boolean);
};
const meta$1 = () => {
  return [
    { title: "Matt Winfield | Digital Portfolio" },
    { name: "description", content: `Matt Winfield's digital portfolio` }
  ];
};
function Layout({ children }) {
  const { theme } = useTheme();
  return /* @__PURE__ */ jsxs("html", { lang: "en", className: theme, children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx("meta", { charSet: "utf-8" }),
      /* @__PURE__ */ jsx("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsx(
        "script",
        {
          defer: true,
          "data-domain": "matt-winfield.com",
          src: "https://pl.matt-winfield.com/js/script.js"
        }
      ),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/x-icon", href: "favicon.ico" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/png", sizes: "16x16", href: "favicon-16.png" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/png", sizes: "32x32", href: "favicon-32.png" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/png", sizes: "64x64", href: "favicon-64.png" }),
      /* @__PURE__ */ jsx("link", { rel: "apple-touch-icon", sizes: "180x180", href: "favicon-180.png" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/png", sizes: "192x192", href: "favicon-192.png" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", type: "image/png", sizes: "512x512", href: "favicon-512.png" }),
      /* @__PURE__ */ jsx(Meta, {}),
      /* @__PURE__ */ jsx(Links, {})
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      /* @__PURE__ */ jsx(MDXProvider, { components: mdxComponents, children }),
      /* @__PURE__ */ jsx(ScrollRestoration, {}),
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
const Header = () => {
  const matches = useMatches();
  const isOnIndexPage = matches.find((m) => m.id === "routes/index");
  return /* @__PURE__ */ jsx("div", { className: "w-full overflow-hidden", children: /* @__PURE__ */ jsx(
    "header",
    {
      className: cn(isOnIndexPage && "fixed", "z-10 flex w-screen items-center py-6"),
      children: /* @__PURE__ */ jsxs(
        "nav",
        {
          className: cn("flex flex-1 items-center justify-between", isOnIndexPage && "container"),
          children: [
            isOnIndexPage && /* @__PURE__ */ jsx(ThemeSwitch, {}),
            /* @__PURE__ */ jsx("div", { className: "mx-3 min-w-0 flex-1", children: !isOnIndexPage && /* @__PURE__ */ jsx(NavMenu, {}) }),
            /* @__PURE__ */ jsx("div", {})
          ]
        }
      )
    }
  ) });
};
const loader$2 = async ({ request }) => {
  const theme = getTheme(request);
  return { theme };
};
function App() {
  const { theme } = useLoaderData();
  const matches = useMatches();
  const outlet = useOutlet();
  const location = useLocation();
  const isOnIndexPage = matches.find((m) => m.id === "routes/index");
  useEffect(() => {
    posthog.capture("$pageview");
  }, [location.pathname]);
  return /* @__PURE__ */ jsx(ThemeProvider, { initialTheme: theme, children: /* @__PURE__ */ jsx(Layout, { children: /* @__PURE__ */ jsxs("div", { className: "flex min-h-full flex-col justify-between", children: [
    /* @__PURE__ */ jsx(Header, {}),
    /* @__PURE__ */ jsx("div", { className: "flex-1 basis-[1px]", children: outlet }),
    !isOnIndexPage && /* @__PURE__ */ jsx(Footer, {})
  ] }) }) });
}
function ErrorBoundary$1() {
  const location = useLocation();
  return /* @__PURE__ */ jsx(
    GeneralErrorBoundary,
    {
      statusHandlers: {
        404: () => /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3", children: [
            /* @__PURE__ */ jsx("h1", { children: "We can't find this page:" }),
            /* @__PURE__ */ jsx("pre", { className: "whitespace-pre-wrap break-all text-body-lg", children: location.pathname })
          ] }),
          /* @__PURE__ */ jsxs(Link$1, { to: "/", className: "flex gap-1", children: [
            /* @__PURE__ */ jsx(ChevronLeft, {}),
            /* @__PURE__ */ jsx("span", { children: "Back to home" })
          ] })
        ] })
      }
    }
  );
}
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary: ErrorBoundary$1,
  default: App,
  links: links$1,
  loader: loader$2,
  meta: meta$1
}, Symbol.toStringTag, { value: "Module" }));
const Paragraph = ({ children, className }) => /* @__PURE__ */ jsx("p", { className: cn("my-2", className), children });
const List = ({ children, className }) => /* @__PURE__ */ jsx("ul", { className: cn("list-outside list-disc pl-10", className), children });
const Heading = ({ children, className }) => {
  return /* @__PURE__ */ jsx("h1", { className: cn(`my-6 text-3xl font-bold`, className), children });
};
const Heading2 = ({ children, className }) => /* @__PURE__ */ jsx("h2", { className: cn("my-5 text-xl font-bold", className), children });
const Heading3 = ({ children, className }) => /* @__PURE__ */ jsx("h3", { className: cn("my-4 text-lg font-bold", className), children });
const Heading4 = ({ children, className }) => /* @__PURE__ */ jsx("h4", { className: cn("my-3 text-base font-bold", className), children });
const Link = ({
  children,
  href,
  className
}) => /* @__PURE__ */ jsx("a", { href, className: cn("text-accent-foreground hover:underline", className), children });
function PrivacyPolicy() {
  return /* @__PURE__ */ jsxs("main", { className: "text container", children: [
    /* @__PURE__ */ jsx(Heading, { className: "my-6 text-3xl font-bold", children: "Privacy Policy" }),
    /* @__PURE__ */ jsx(Paragraph, { className: "my-2 text-muted-foreground", children: "Last updated: June 14, 2024" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "This Privacy Policy describes the policies and procedures on the collection, use and disclosure of Your information when You use the Services developed by Matthew Winfield and tells You about Your privacy rights and how the law protects You." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We use Your Personal data to provide and improve the Services. By using the Services, You agree to the collection and use of information in accordance with this Privacy Policy." }),
    /* @__PURE__ */ jsx(Heading2, { className: "my-5 text-2xl font-bold", children: "Interpretation and Definitions" }),
    /* @__PURE__ */ jsx(Heading3, { className: "my-3 text-xl font-bold", children: "Interpretation" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether they appear in singular or in plural." }),
    /* @__PURE__ */ jsx(Heading3, { className: "my-3 text-xl font-bold", children: "Definitions" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "For the purposes of this Privacy Policy:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Account" }),
        " means a unique account created for You to access our Services or parts of our Services."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Affiliate" }),
        ' means an entity that controls, is controlled by or is under common control with a party, where "control" means ownership of 50% or more of the shares, equity interest or other securities entitled to vote for election of directors or other managing authority.'
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Company" }),
        ' (referred to as either "the Company", "We", "Us" or "Our" in this Agreement) refers to Matthew Winfield.'
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Cookies" }),
        " are small files that are placed on Your computer, mobile device or any other device by a website, containing the details of Your browsing history on that website among its many uses."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Country" }),
        " refers to: United Kingdom"
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Device" }),
        " means any device that can access the Services such as a computer, a cellphone or a digital tablet."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Personal Data" }),
        " is any information that relates to an identified or identifiable individual."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Services" }),
        " refers to the Websites, and any other websites, web pages, mobile applications and social media applications owned or operated by Matthew Winfield."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Service Provider" }),
        " means any natural or legal person who processes the data on behalf of the Company. It refers to third-party companies or individuals employed by the Company to facilitate the Services, to provide the Services on behalf of the Company, to perform services related to the Services or to assist the Company in analyzing how the Services are used."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Usage Data" }),
        " refers to data collected automatically, either generated by the use of the Services or from the Services infrastructure itself (for example, the duration of a page visit)."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "Websites" }),
        " refers to the Matt Winfield website, accessible from",
        " ",
        /* @__PURE__ */ jsx(Link, { href: "https://www.matt-winfield.com", children: "https://www.matt-winfield.com" }),
        ", and any other websites, web pages, mobile applications and social media applications owned or operated by Matthew Winfield."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "You" }),
        " means the individual accessing or using the Services, or the company, or other legal entity on behalf of which such individual is accessing or using the Services, as applicable."
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(Heading2, { children: "Collecting and Using Your Personal Data" }),
    /* @__PURE__ */ jsx(Heading3, { children: "Types of Data Collected" }),
    /* @__PURE__ */ jsx(Heading4, { children: "Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "While using Our Services, We may ask You to provide Us with certain personally identifiable information that can be used to contact or identify You. Personally identifiable information may include, but is not limited to:" }),
    /* @__PURE__ */ jsx(List, { children: /* @__PURE__ */ jsx("li", { children: "Usage Data" }) }),
    /* @__PURE__ */ jsx(Heading4, { children: "Usage Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Usage Data is collected automatically when using the Services." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Usage Data may include information such as Your Device's Internet Protocol address (e.g. IP address), browser type, browser version, the pages of our Services that You visit, the time and date of Your visit, the time spent on those pages, unique device identifiers and other diagnostic data." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "When You access the Services by or through a mobile device, We may collect certain information automatically, including, but not limited to, the type of mobile device You use, Your mobile device unique ID, the IP address of Your mobile device, Your mobile operating system, the type of mobile Internet browser You use, unique device identifiers and other diagnostic data." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We may also collect information that Your browser sends whenever You visit our Services or when You access the Services by or through a mobile device." }),
    /* @__PURE__ */ jsx(Heading4, { children: "Tracking Technologies and Cookies" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We use Cookies and similar tracking technologies to track the activity on Our Services and store certain information. Tracking technologies used are beacons, tags, and scripts to collect and track information and to improve and analyze Our Services. The technologies We use may include:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Analytics scripts." }),
        " We make use of analytics on some of our services to help us understand how our services are used. This data is anonymised and cannot be used to identify you."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Cookies or Browser Cookies." }),
        " A cookie is a small file placed on Your Device. You can instruct Your browser to refuse all Cookies or to indicate when a Cookie is being sent. However, if You do not accept Cookies, You may not be able to use some parts of our Services. Unless you have adjusted Your browser setting so that it will refuse Cookies, our Services may use Cookies."
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Paragraph, { children: [
      'Cookies can be "Persistent" or "Session" Cookies. Persistent Cookies remain on Your personal computer or mobile device when You go offline, while Session Cookies are deleted as soon as You close Your web browser.',
      " "
    ] }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We use both Session and Persistent Cookies for the purposes set out below:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx(Paragraph, { children: /* @__PURE__ */ jsx("strong", { children: "Necessary / Essential Cookies" }) }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Type: Session Cookies" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Administered by: Us" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Purpose: These Cookies are essential to provide You with services available through the Websites and to enable You to use some of its features. They help to authenticate users and prevent fraudulent use of user accounts. Without these Cookies, the services that You have asked for cannot be provided, and We only use these Cookies to provide You with those services." })
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx(Paragraph, { children: /* @__PURE__ */ jsx("strong", { children: "Cookies Policy / Notice Acceptance Cookies" }) }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Type: Persistent Cookies" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Administered by: Us" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Purpose: These Cookies identify if users have accepted the use of cookies on the Websites." })
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx(Paragraph, { children: /* @__PURE__ */ jsx("strong", { children: "Functionality Cookies" }) }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Type: Persistent Cookies" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Administered by: Us" }),
        /* @__PURE__ */ jsx(Paragraph, { children: "Purpose: These Cookies allow us to remember choices You make when You use the Websites, such as remembering your login details or language preference. The purpose of these Cookies is to provide You with a more personal experience and to avoid You having to re-enter your preferences every time You use the Websites." })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Heading3, { children: "Use of Your Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The Company may use Personal Data for the following purposes:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "To provide and maintain our Services" }),
        ", including to monitor the usage of our Services."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "To manage Your Account:" }),
        " to manage Your registration as a user of the Services. The Personal Data You provide can give You access to different functionalities of the Services that are available to You as a registered user."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "For the performance of a contract:" }),
        " the development, compliance and undertaking of the purchase contract for the products, items or services You have purchased or of any other contract with Us through the Services."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "To contact You:" }),
        " To contact You by email, telephone calls, SMS, or other equivalent forms of electronic communication, such as a mobile application's push notifications regarding updates or informative communications related to the functionalities, products or contracted services, including the security updates, when necessary or reasonable for their implementation."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "To provide You" }),
        " with news, special offers and general information about other goods, services and events which we offer that are similar to those that you have already purchased or enquired about unless You have opted not to receive such information."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "To manage Your requests:" }),
        " To attend and manage Your requests to Us."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "For business transfers:" }),
        " We may use Your information to evaluate or conduct a merger, divestiture, restructuring, reorganization, dissolution, or other sale or transfer of some or all of Our assets, whether as a going concern or as part of bankruptcy, liquidation, or similar proceeding, in which Personal Data held by Us about our Services users is among the assets transferred."
      ] }) }),
      /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Paragraph, { children: [
        /* @__PURE__ */ jsx("strong", { children: "For other purposes" }),
        ": We may use Your information for other purposes, such as data analysis, identifying usage trends, determining the effectiveness of our promotional campaigns and to evaluate and improve our Services, products, services, marketing and your experience."
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We may share Your personal information in the following situations:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "With Service Providers:" }),
        " We may share Your personal information with Services Providers to monitor and analyze the use of our Services, to contact You."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "For business transfers:" }),
        " We may share or transfer Your personal information in connection with, or during negotiations of, any merger, sale of Company assets, financing, or acquisition of all or a portion of Our business to another company."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "With Affiliates:" }),
        " We may share Your information with Our affiliates, in which case we will require those affiliates to honor this Privacy Policy. Affiliates include Our parent company and any other subsidiaries, joint venture partners or other companies that We control or that are under common control with Us."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "With business partners:" }),
        " We may share Your information with Our business partners to offer You certain products, services or promotions."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "With other users:" }),
        " when You share personal information or otherwise interact in the public areas with other users, such information may be viewed by all users and may be publicly distributed outside."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "With Your consent" }),
        ": We may disclose Your personal information for any other purpose with Your consent."
      ] })
    ] }),
    /* @__PURE__ */ jsx(Heading3, { children: "Retention of Your Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal agreements and policies." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of Our Services, or We are legally obligated to retain this data for longer time periods." }),
    /* @__PURE__ */ jsx(Heading3, { children: "Transfer of Your Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Your information, including Personal Data, is processed at the Company's operating offices and in any other places where the parties involved in the processing are located. It means that this information may be transferred to — and maintained on — computers located outside of Your state, province, country or other governmental jurisdiction where the data protection laws may differ than those from Your jurisdiction." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Your consent to this Privacy Policy followed by Your submission of such information represents Your agreement to that transfer." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The Company will take all steps reasonably necessary to ensure that Your data is treated securely and in accordance with this Privacy Policy and no transfer of Your Personal Data will take place to an organization or a country unless there are adequate controls in place including the security of Your data and other personal information." }),
    /* @__PURE__ */ jsx(Heading3, { children: "Delete Your Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "You have the right to delete or request that We assist in deleting the Personal Data that We have collected about You." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Our Services may give You the ability to delete certain information about You from within the Services." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "You may update, amend, or delete Your information at any time by signing in to Your Account, if you have one, and visiting the account settings section that allows you to manage Your personal information. You may also contact Us to request access to, correct, or delete any personal information that You have provided to Us." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Please note, however, that We may need to retain certain information when we have a legal obligation or lawful basis to do so." }),
    /* @__PURE__ */ jsx(Heading3, { children: "Disclosure of Your Personal Data" }),
    /* @__PURE__ */ jsx(Heading4, { children: "Business Transactions" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "If the Company is involved in a merger, acquisition or asset sale, Your Personal Data may be transferred. We will provide notice before Your Personal Data is transferred and becomes subject to a different Privacy Policy." }),
    /* @__PURE__ */ jsx(Heading4, { children: "Law enforcement" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Under certain circumstances, the Company may be required to disclose Your Personal Data if required to do so by law or in response to valid requests by public authorities (e.g. a court or a government agency)." }),
    /* @__PURE__ */ jsx(Heading4, { children: "Other legal requirements" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The Company may disclose Your Personal Data in the good faith belief that such action is necessary to:" }),
    /* @__PURE__ */ jsxs(List, { children: [
      /* @__PURE__ */ jsx("li", { children: "Comply with a legal obligation" }),
      /* @__PURE__ */ jsx("li", { children: "Protect and defend the rights or property of the Company" }),
      /* @__PURE__ */ jsx("li", { children: "Prevent or investigate possible wrongdoing in connection with the Services" }),
      /* @__PURE__ */ jsx("li", { children: "Protect the personal safety of Users of the Services or the public" }),
      /* @__PURE__ */ jsx("li", { children: "Protect against legal liability" })
    ] }),
    /* @__PURE__ */ jsx(Heading3, { children: "Security of Your Personal Data" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "The security of Your Personal Data is important to Us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While We strive to use commercially acceptable means to protect Your Personal Data, We cannot guarantee its absolute security." }),
    /* @__PURE__ */ jsx(Heading2, { children: "Children's Privacy" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Our Services does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from anyone under the age of 13. If You are a parent or guardian and You are aware that Your child has provided Us with Personal Data, please contact Us. If We become aware that We have collected Personal Data from anyone under the age of 13 without verification of parental consent, We take steps to remove that information from Our servers." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "If We need to rely on consent as a legal basis for processing Your information and Your country requires consent from a parent, We may require Your parent's consent before We collect and use that information." }),
    /* @__PURE__ */ jsx(Heading2, { children: "Links to Other Websites" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "Our Services may contain links to other websites that are not operated by Us. If You click on a third party link, You will be directed to that third party's site. We strongly advise You to review the Privacy Policy of every site You visit." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We have no control over and assume no responsibility for the content, privacy policies or practices of any third party sites or services." }),
    /* @__PURE__ */ jsx(Heading2, { children: "Changes to this Privacy Policy" }),
    /* @__PURE__ */ jsx(Paragraph, { children: "We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page." }),
    /* @__PURE__ */ jsx(Paragraph, { children: "You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page." })
  ] });
}
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: PrivacyPolicy
}, Symbol.toStringTag, { value: "Module" }));
const SvgReact = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "React"), /* @__PURE__ */ React.createElement("path", { d: "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z" }));
const SvgTypescript = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "TypeScript"), /* @__PURE__ */ React.createElement("path", { d: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" }));
const SvgCsharp = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "C Sharp"), /* @__PURE__ */ React.createElement("path", { d: "M1.194 7.543v8.913c0 1.103.588 2.122 1.544 2.674l7.718 4.456a3.086 3.086 0 0 0 3.088 0l7.718-4.456a3.087 3.087 0 0 0 1.544-2.674V7.543a3.084 3.084 0 0 0-1.544-2.673L13.544.414a3.086 3.086 0 0 0-3.088 0L2.738 4.87a3.085 3.085 0 0 0-1.544 2.673Zm5.403 2.914v3.087a.77.77 0 0 0 .772.772.773.773 0 0 0 .772-.772.773.773 0 0 1 1.317-.546.775.775 0 0 1 .226.546 2.314 2.314 0 1 1-4.631 0v-3.087c0-.615.244-1.203.679-1.637a2.312 2.312 0 0 1 3.274 0c.434.434.678 1.023.678 1.637a.769.769 0 0 1-.226.545.767.767 0 0 1-1.091 0 .77.77 0 0 1-.226-.545.77.77 0 0 0-.772-.772.771.771 0 0 0-.772.772Zm12.35 3.087a.77.77 0 0 1-.772.772h-.772v.772a.773.773 0 0 1-1.544 0v-.772h-1.544v.772a.773.773 0 0 1-1.317.546.775.775 0 0 1-.226-.546v-.772H12a.771.771 0 1 1 0-1.544h.772v-1.543H12a.77.77 0 1 1 0-1.544h.772v-.772a.773.773 0 0 1 1.317-.546.775.775 0 0 1 .226.546v.772h1.544v-.772a.773.773 0 0 1 1.544 0v.772h.772a.772.772 0 0 1 0 1.544h-.772v1.543h.772a.776.776 0 0 1 .772.772Zm-3.088-2.315h-1.544v1.543h1.544v-1.543Z" }));
const SvgDocker = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Docker"), /* @__PURE__ */ React.createElement("path", { d: "M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.186.186v1.887c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.082.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288Z" }));
const SvgAngular = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Angular"), /* @__PURE__ */ React.createElement("path", { d: "M9.96 12.648h4.08L12 7.74l-2.04 4.908zM12 0 .828 3.984l1.704 14.772L12 24l9.468-5.244 1.704-14.772L12 0zm6.972 18.312h-2.604l-1.404-3.504H9.036l-1.404 3.504H5.028L12 2.652l6.972 15.66z" }));
const SvgGooglecloud = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Google Cloud"), /* @__PURE__ */ React.createElement("path", { d: "M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-2.821-4.552l-.043.043.006-.05A9.344 9.344 0 0 0 12.19 2.38zm-.358 4.146c1.244-.04 2.518.368 3.486 1.15a5.186 5.186 0 0 1 1.862 4.078v.518c3.53-.07 3.53 5.262 0 5.193h-5.193l-.008.009v-.04H6.785a2.59 2.59 0 0 1-1.067-.23h.001a2.597 2.597 0 1 1 3.437-3.437l3.013-3.012A6.747 6.747 0 0 0 8.11 8.24c.018-.01.04-.026.054-.023a5.186 5.186 0 0 1 3.67-1.69z" }));
const SvgMysql = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "MySQL"), /* @__PURE__ */ React.createElement("path", { d: "M16.405 5.501c-.115 0-.193.014-.274.033v.013h.014c.054.104.146.18.214.273.054.107.1.214.154.32l.014-.015c.094-.066.14-.172.14-.333-.04-.047-.046-.094-.08-.14-.04-.067-.126-.1-.18-.153zM5.77 18.695h-.927a50.854 50.854 0 00-.27-4.41h-.008l-1.41 4.41H2.45l-1.4-4.41h-.01a72.892 72.892 0 00-.195 4.41H0c.055-1.966.192-3.81.41-5.53h1.15l1.335 4.064h.008l1.347-4.064h1.095c.242 2.015.384 3.86.428 5.53zm4.017-4.08c-.378 2.045-.876 3.533-1.492 4.46-.482.716-1.01 1.073-1.583 1.073-.153 0-.34-.046-.566-.138v-.494c.11.017.24.026.386.026.268 0 .483-.075.647-.222.197-.18.295-.382.295-.605 0-.155-.077-.47-.23-.944L6.23 14.615h.91l.727 2.36c.164.536.233.91.205 1.123.4-1.064.678-2.227.835-3.483zm12.325 4.08h-2.63v-5.53h.885v4.85h1.745zm-3.32.135l-1.016-.5c.09-.076.177-.158.255-.25.433-.506.648-1.258.648-2.253 0-1.83-.718-2.746-2.155-2.746-.704 0-1.254.232-1.65.697-.43.508-.646 1.256-.646 2.245 0 .972.19 1.686.574 2.14.35.41.877.615 1.583.615.264 0 .506-.033.725-.098l1.325.772.36-.622zM15.5 17.588c-.225-.36-.337-.94-.337-1.736 0-1.393.424-2.09 1.27-2.09.443 0 .77.167.977.5.224.362.336.936.336 1.723 0 1.404-.424 2.108-1.27 2.108-.445 0-.77-.167-.978-.5zm-1.658-.425c0 .47-.172.856-.516 1.156-.344.3-.803.45-1.384.45-.543 0-1.064-.172-1.573-.515l.237-.476c.438.22.833.328 1.19.328.332 0 .593-.073.783-.22a.754.754 0 00.3-.615c0-.33-.23-.61-.648-.845-.388-.213-1.163-.657-1.163-.657-.422-.307-.632-.636-.632-1.177 0-.45.157-.81.47-1.085.315-.278.72-.415 1.22-.415.512 0 .98.136 1.4.41l-.213.476a2.726 2.726 0 00-1.064-.23c-.283 0-.502.068-.654.206a.685.685 0 00-.248.524c0 .328.234.61.666.85.393.215 1.187.67 1.187.67.433.305.648.63.648 1.168zm9.382-5.852c-.535-.014-.95.04-1.297.188-.1.04-.26.04-.274.167.055.053.063.14.11.214.08.134.218.313.346.407.14.11.28.216.427.31.26.16.555.255.81.416.145.094.293.213.44.313.073.05.12.14.214.172v-.02c-.046-.06-.06-.147-.105-.214-.067-.067-.134-.127-.2-.193a3.223 3.223 0 00-.695-.675c-.214-.146-.682-.35-.77-.595l-.013-.014c.146-.013.32-.066.46-.106.227-.06.435-.047.67-.106.106-.027.213-.06.32-.094v-.06c-.12-.12-.21-.283-.334-.395a8.867 8.867 0 00-1.104-.823c-.21-.134-.476-.22-.697-.334-.08-.04-.214-.06-.26-.127-.12-.146-.19-.34-.275-.514a17.69 17.69 0 01-.547-1.163c-.12-.262-.193-.523-.34-.763-.69-1.137-1.437-1.826-2.586-2.5-.247-.14-.543-.2-.856-.274-.167-.008-.334-.02-.5-.027-.11-.047-.216-.174-.31-.235-.38-.24-1.364-.76-1.644-.072-.18.434.267.862.422 1.082.115.153.26.328.34.5.047.116.06.235.107.356.106.294.207.622.347.897.073.14.153.287.247.413.054.073.146.107.167.227-.094.136-.1.334-.154.5-.24.757-.146 1.693.194 2.25.107.166.362.534.703.393.3-.12.234-.5.32-.835.02-.08.007-.133.048-.187v.015c.094.188.188.367.274.555.206.328.566.668.867.895.16.12.287.328.487.402v-.02h-.015c-.043-.058-.1-.086-.154-.133a3.445 3.445 0 01-.35-.4 8.76 8.76 0 01-.747-1.218c-.11-.21-.202-.436-.29-.643-.04-.08-.04-.2-.107-.24-.1.146-.247.273-.32.453-.127.288-.14.642-.188 1.01-.027.007-.014 0-.027.014-.214-.052-.287-.274-.367-.46-.2-.475-.233-1.238-.06-1.785.047-.14.247-.582.167-.716-.042-.127-.174-.2-.247-.303a2.478 2.478 0 01-.24-.427c-.16-.374-.24-.788-.414-1.162-.08-.173-.22-.354-.334-.513-.127-.18-.267-.307-.368-.52-.033-.073-.08-.194-.027-.274.014-.054.042-.075.094-.09.088-.072.335.022.422.062.247.1.455.194.662.334.094.066.195.193.315.226h.14c.214.047.455.014.655.073.355.114.675.28.962.46a5.953 5.953 0 012.085 2.286c.08.154.115.295.188.455.14.33.313.663.455.982.14.315.275.636.476.897.1.14.502.213.682.286.133.06.34.115.46.188.23.14.454.3.67.454.11.076.443.243.463.378z" }));
const SvgRemix = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Remix"), /* @__PURE__ */ React.createElement("path", { d: "M21.511 18.508c.216 2.773.216 4.073.216 5.492H15.31c0-.309.006-.592.011-.878.018-.892.036-1.821-.109-3.698-.19-2.747-1.374-3.358-3.55-3.358H1.574v-5h10.396c2.748 0 4.122-.835 4.122-3.049 0-1.946-1.374-3.125-4.122-3.125H1.573V0h11.541c6.221 0 9.313 2.938 9.313 7.632 0 3.511-2.176 5.8-5.114 6.182 2.48.497 3.93 1.909 4.198 4.694ZM1.573 24v-3.727h6.784c1.133 0 1.379.84 1.379 1.342V24Z" }));
const SvgTailwindcss = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Tailwind CSS"), /* @__PURE__ */ React.createElement("path", { d: "M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z" }));
const SvgPrisma = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Prisma"), /* @__PURE__ */ React.createElement("path", { d: "M21.8068 18.2848L13.5528.7565c-.207-.4382-.639-.7273-1.1286-.7541-.5023-.0293-.9523.213-1.2062.6253L2.266 15.1271c-.2773.4518-.2718 1.0091.0158 1.4555l4.3759 6.7786c.2608.4046.7127.6388 1.1823.6388.1332 0 .267-.0188.3987-.0577l12.7019-3.7568c.3891-.1151.7072-.3904.8737-.7553s.1633-.7828-.0075-1.1454zm-1.8481.7519L9.1814 22.2242c-.3292.0975-.6448-.1873-.5756-.5194l3.8501-18.4386c.072-.3448.5486-.3996.699-.0803l7.1288 15.138c.1344.2856-.019.6224-.325.7128z" }));
const SvgSqlite = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "SQLite"), /* @__PURE__ */ React.createElement("path", { d: "M21.678.521c-1.032-.92-2.28-.55-3.513.544a8.71 8.71 0 0 0-.547.535c-2.109 2.237-4.066 6.38-4.674 9.544.237.48.422 1.093.544 1.561a13.044 13.044 0 0 1 .164.703s-.019-.071-.096-.296l-.05-.146a1.689 1.689 0 0 0-.033-.08c-.138-.32-.518-.995-.686-1.289-.143.423-.27.818-.376 1.176.484.884.778 2.4.778 2.4s-.025-.099-.147-.442c-.107-.303-.644-1.244-.772-1.464-.217.804-.304 1.346-.226 1.478.152.256.296.698.422 1.186.286 1.1.485 2.44.485 2.44l.017.224a22.41 22.41 0 0 0 .056 2.748c.095 1.146.273 2.13.5 2.657l.155-.084c-.334-1.038-.47-2.399-.41-3.967.09-2.398.642-5.29 1.661-8.304 1.723-4.55 4.113-8.201 6.3-9.945-1.993 1.8-4.692 7.63-5.5 9.788-.904 2.416-1.545 4.684-1.931 6.857.666-2.037 2.821-2.912 2.821-2.912s1.057-1.304 2.292-3.166c-.74.169-1.955.458-2.362.629-.6.251-.762.337-.762.337s1.945-1.184 3.613-1.72C21.695 7.9 24.195 2.767 21.678.521m-18.573.543A1.842 1.842 0 0 0 1.27 2.9v16.608a1.84 1.84 0 0 0 1.835 1.834h9.418a22.953 22.953 0 0 1-.052-2.707c-.006-.062-.011-.141-.016-.2a27.01 27.01 0 0 0-.473-2.378c-.121-.47-.275-.898-.369-1.057-.116-.197-.098-.31-.097-.432 0-.12.015-.245.037-.386a9.98 9.98 0 0 1 .234-1.045l.217-.028c-.017-.035-.014-.065-.031-.097l-.041-.381a32.8 32.8 0 0 1 .382-1.194l.2-.019c-.008-.016-.01-.038-.018-.053l-.043-.316c.63-3.28 2.587-7.443 4.8-9.791.066-.069.133-.128.198-.194Z" }));
const SvgNextdotjs = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Next.js"), /* @__PURE__ */ React.createElement("path", { d: "M11.5725 0c-.1763 0-.3098.0013-.3584.0067-.0516.0053-.2159.021-.3636.0328-3.4088.3073-6.6017 2.1463-8.624 4.9728C1.1004 6.584.3802 8.3666.1082 10.255c-.0962.659-.108.8537-.108 1.7474s.012 1.0884.108 1.7476c.652 4.506 3.8591 8.2919 8.2087 9.6945.7789.2511 1.6.4223 2.5337.5255.3636.04 1.9354.04 2.299 0 1.6117-.1783 2.9772-.577 4.3237-1.2643.2065-.1056.2464-.1337.2183-.1573-.0188-.0139-.8987-1.1938-1.9543-2.62l-1.919-2.592-2.4047-3.5583c-1.3231-1.9564-2.4117-3.556-2.4211-3.556-.0094-.0026-.0187 1.5787-.0235 3.509-.0067 3.3802-.0093 3.5162-.0516 3.596-.061.115-.108.1618-.2064.2134-.075.0374-.1408.0445-.495.0445h-.406l-.1078-.068a.4383.4383 0 01-.1572-.1712l-.0493-.1056.0053-4.703.0067-4.7054.0726-.0915c.0376-.0493.1174-.1125.1736-.143.0962-.047.1338-.0517.5396-.0517.4787 0 .5584.0187.6827.1547.0353.0377 1.3373 1.9987 2.895 4.3608a10760.433 10760.433 0 004.7344 7.1706l1.9002 2.8782.096-.0633c.8518-.5536 1.7525-1.3418 2.4657-2.1627 1.5179-1.7429 2.4963-3.868 2.8247-6.134.0961-.6591.1078-.854.1078-1.7475 0-.8937-.012-1.0884-.1078-1.7476-.6522-4.506-3.8592-8.2919-8.2087-9.6945-.7672-.2487-1.5836-.42-2.4985-.5232-.169-.0176-1.0835-.0366-1.6123-.037zm4.0685 7.217c.3473 0 .4082.0053.4857.047.1127.0562.204.1642.237.2767.0186.061.0234 1.3653.0186 4.3044l-.0067 4.2175-.7436-1.14-.7461-1.14v-3.066c0-1.982.0093-3.0963.0234-3.1502.0375-.1313.1196-.2346.2323-.2955.0961-.0494.1313-.054.4997-.054z" }));
const SvgHtml5 = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "HTML5"), /* @__PURE__ */ React.createElement("path", { d: "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" }));
const SvgCss3 = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "CSS3"), /* @__PURE__ */ React.createElement("path", { d: "M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z" }));
const SvgJavascript = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "JavaScript"), /* @__PURE__ */ React.createElement("path", { d: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" }));
const SvgPostgresql = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "PostgreSQL"), /* @__PURE__ */ React.createElement("path", { d: "M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z" }));
const SvgStyledcomponents = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "styled-components"), /* @__PURE__ */ React.createElement("path", { d: "M16.214 6.762l-.075.391c-.116.741-.074.953.244 1.228l.307.254-.318 1.418c-.19.846-.423 1.555-.571 1.788-.127.201-.275.497-.307.656-.053.19-.233.381-.508.55-.243.138-.72.508-1.058.805-.27.243-.456.392-.557.456l-.33.261c-.106.17-.166.307-.189.411-.023.107-.01.178.024.23.033.05.09.085.168.107a.954.954 0 00.282.023 3 3 0 00.632-.112c.07-.019.125-.037.173-.053.074-.091.245-.263.548-.562.804-.793 1.111-1.227.794-1.11-.117.042-.064-.064.137-.276.424-.413.667-1.037 1.175-2.994.402-1.545.402-1.567.698-1.567.139 0 .532.024.532.024V6.762h-.902zm3.839 3.165c-.064 0-.17.096-.233.202-.116.19.021.306 1.767 1.396 1.037.657 1.873 1.217 1.852 1.26-.021.031-.868.582-1.883 1.217-1.842 1.142-1.852 1.153-1.683 1.386.212.275 0 .37 2.391-1.122L24 13.155v-.836l-1.937-1.196c-1.047-.656-1.957-1.185-2.01-1.196zm-16.085.117c-.053 0-.963.54-2.01 1.185L0 12.425v.836l1.947 1.217c1.08.666 1.99 1.217 2.032 1.217.042 0 .127-.096.212-.212.127-.201.02-.286-1.768-1.418C.72 12.996.54 12.848.71 12.732c.106-.074.91-.572 1.778-1.111 1.979-1.217 1.873-1.133 1.714-1.387-.063-.105-.17-.2-.233-.19zm8.684.023c-.292-.002-.92.443-2.8 1.978-.081.193-.088.326-.051.412.024.059.068.1.129.13.06.03.138.048.224.055.171.015.373-.012.536-.044l.11-.025a.386.386 0 01.144-.118c.116-.064.603-.508 1.09-.984.857-.868 1.058-1.26.709-1.387a.24.24 0 00-.09-.017zm2.196.603c-.257.007-.72.305-1.513.938-.398.323-.65.497-.785.533l-.524.414c-.197.36-.226.583-.174.706a.25.25 0 00.138.134.644.644 0 00.24.045 2.18 2.18 0 00.58-.085 3.466 3.466 0 00.291-.092l.029-.012.053-.028c.1-.129.33-.372.618-.652.91-.878 1.375-1.502 1.28-1.735-.043-.113-.117-.17-.233-.166zm-2.424 1.08c-.074.008-.24.136-.539.398-.432.382-.903.602-1.066.504a3.97 3.97 0 01-.114.024c-.166.033-.373.06-.558.045a.708.708 0 01-.252-.063.337.337 0 01-.168-.17c-.037-.09-.037-.202.005-.345l-.65.534-1.471 1.217V15.867l4.82-3.797a.41.41 0 01.016-.123c.037-.134.035-.202-.023-.196zm2.074.639c-.073 0-.195.103-.39.31-.265.283-.682.557-.903.613l-.034.018a2.191 2.191 0 01-.11.042c-.06.02-.138.044-.228.068-.18.049-.404.094-.604.089a.732.732 0 01-.275-.054.344.344 0 01-.184-.18c-.058-.139-.035-.334.092-.611L7.61 16.033v1.205h1.868l3.962-3.112c.103-.114.258-.27.467-.465.56-.519.687-.698.687-.963 0-.206-.023-.31-.096-.31zm.943 1.95l-.339.338c-.19.18-.529.402-.761.497l-.046.02-.003.005-.01.01c-.009.007-.013.008-.02.011a3.432 3.432 0 01-.282.093 3.058 3.058 0 01-.65.115 1.035 1.035 0 01-.31-.027.364.364 0 01-.218-.144c-.048-.074-.062-.173-.035-.295a1.11 1.11 0 01.095-.25l-3.197 2.526h4.252l.508-.582c.698-.814 1.016-1.396 1.016-1.894z" }));
const SvgRedux = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Redux"), /* @__PURE__ */ React.createElement("path", { d: "M16.634 16.504c.87-.075 1.543-.84 1.5-1.754-.047-.914-.796-1.648-1.709-1.648h-.061a1.71 1.71 0 00-1.648 1.769c.03.479.226.869.494 1.153-1.048 2.038-2.621 3.536-5.005 4.795-1.603.838-3.296 1.154-4.944.93-1.378-.195-2.456-.81-3.116-1.799-.988-1.499-1.078-3.116-.255-4.734.6-1.17 1.499-2.023 2.099-2.443a9.96 9.96 0 01-.42-1.543C-.868 14.408-.416 18.752.932 20.805c1.004 1.498 3.057 2.456 5.304 2.456.6 0 1.23-.044 1.843-.194 3.897-.749 6.848-3.086 8.541-6.532zm5.348-3.746c-2.32-2.728-5.738-4.226-9.634-4.226h-.51c-.253-.554-.837-.899-1.498-.899h-.045c-.943 0-1.678.81-1.647 1.753.03.898.794 1.648 1.708 1.648h.074a1.69 1.69 0 001.499-1.049h.555c2.309 0 4.495.674 6.488 1.992 1.527 1.005 2.622 2.323 3.237 3.897.538 1.288.509 2.547-.045 3.597-.855 1.647-2.294 2.517-4.196 2.517-1.199 0-2.367-.375-2.967-.644-.36.298-.96.793-1.394 1.093 1.318.598 2.652.943 3.94.943 2.922 0 5.094-1.647 5.919-3.236.898-1.798.824-4.824-1.47-7.416zM6.49 17.042c.03.899.793 1.648 1.708 1.648h.06a1.688 1.688 0 001.648-1.768c0-.9-.779-1.647-1.693-1.647h-.06c-.06 0-.15 0-.226.029-1.243-2.098-1.768-4.347-1.572-6.772.12-1.828.72-3.417 1.797-4.735.9-1.124 2.593-1.68 3.747-1.708 3.236-.061 4.585 3.971 4.689 5.574l1.498.45C17.741 3.197 14.686.62 11.764.62 9.02.62 6.49 2.613 5.47 5.535 4.077 9.43 4.991 13.177 6.7 16.174c-.15.195-.24.539-.21.868z" }));
const SvgGit = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Git"), /* @__PURE__ */ React.createElement("path", { d: "M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187" }));
const SvgPwa = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "PWA"), /* @__PURE__ */ React.createElement("path", { d: "M20.5967 7.482L24 16.518h-2.5098l-.5816-1.6184h-3.2452l.6933-1.7532h2.0019l-.95-2.6597 1.1881-3.0047zm-8.111 0l1.7722 5.8393L16.75 7.482h2.4154l-3.6433 9.036h-2.3833l-1.6395-5.2366-1.7196 5.2366h-2.377l-1.233-2.1161 1.2144-3.7415 1.342 2.6609 1.9029-5.8393h1.8566zm-8.7453 0c1.0635 0 1.8713.3055 2.4234.9166a2.647 2.647 0 01.2806.3684l-1.0753 3.3128-.3847 1.1854c-.352.1006-.7533.1509-1.204.1509H2.2928v3.102H0V7.482zm-.5816 1.7532h-.866v2.4276h.8597c.5577 0 .9406-.1194 1.1485-.3582.1896-.215.2845-.5058.2845-.8724 0-.364-.1079-.6544-.3235-.8714-.2157-.217-.5834-.3256-1.1032-.3256z" }));
const SvgAmazonwebservices = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Amazon Web Services"), /* @__PURE__ */ React.createElement("path", { d: "M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.263-.168.311a.51.51 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.416-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.877.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167zM21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994z" }));
const SvgMicrosoftazure = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Microsoft Azure"), /* @__PURE__ */ React.createElement("path", { d: "M22.379 23.343a1.62 1.62 0 0 0 1.536-2.14v.002L17.35 1.76A1.62 1.62 0 0 0 15.816.657H8.184A1.62 1.62 0 0 0 6.65 1.76L.086 21.204a1.62 1.62 0 0 0 1.536 2.139h4.741a1.62 1.62 0 0 0 1.535-1.103l.977-2.892 4.947 3.675c.28.208.618.32.966.32m-3.084-12.531 3.624 10.739a.54.54 0 0 1-.51.713v-.001h-.03a.54.54 0 0 1-.322-.106l-9.287-6.9h4.853m6.313 7.006c.116-.326.13-.694.007-1.058L9.79 1.76a1.722 1.722 0 0 0-.007-.02h6.034a.54.54 0 0 1 .512.366l6.562 19.445a.54.54 0 0 1-.338.684" }));
const SvgMicrosoft = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "Microsoft"), /* @__PURE__ */ React.createElement("path", { d: "M0 0v11.408h11.408V0zm12.594 0v11.408H24V0zM0 12.594V24h11.408V12.594zm12.594 0V24H24V12.594z" }));
const SvgGithubactions = (props) => /* @__PURE__ */ React.createElement("svg", { role: "img", viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", ...props }, /* @__PURE__ */ React.createElement("title", null, "GitHub Actions"), /* @__PURE__ */ React.createElement("path", { d: "M10.984 13.836a.5.5 0 0 1-.353-.146l-.745-.743a.5.5 0 1 1 .706-.708l.392.391 1.181-1.18a.5.5 0 0 1 .708.707l-1.535 1.533a.504.504 0 0 1-.354.146zm9.353-.147l1.534-1.532a.5.5 0 0 0-.707-.707l-1.181 1.18-.392-.391a.5.5 0 1 0-.706.708l.746.743a.497.497 0 0 0 .706-.001zM4.527 7.452l2.557-1.585A1 1 0 0 0 7.09 4.17L4.533 2.56A1 1 0 0 0 3 3.406v3.196a1.001 1.001 0 0 0 1.527.85zm2.03-2.436L4 6.602V3.406l2.557 1.61zM24 12.5c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3h-2.08a3.503 3.503 0 0 1-3.46 3 3.502 3.502 0 0 1-3.46-3h-.558c-.972 0-1.85-.399-2.482-1.042V17c0 1.654 1.346 3 3 3h.04c.244-1.693 1.7-3 3.46-3 1.93 0 3.5 1.57 3.5 3.5S13.43 24 11.5 24a3.502 3.502 0 0 1-3.46-3H8c-2.206 0-4-1.794-4-4V9.899A5.008 5.008 0 0 1 0 5c0-2.757 2.243-5 5-5s5 2.243 5 5a5.005 5.005 0 0 1-4.952 4.998A2.482 2.482 0 0 0 7.482 12h.558c.244-1.693 1.7-3 3.46-3a3.502 3.502 0 0 1 3.46 3h2.08a3.503 3.503 0 0 1 3.46-3c1.93 0 3.5 1.57 3.5 3.5zm-15 8c0 1.378 1.122 2.5 2.5 2.5s2.5-1.122 2.5-2.5-1.122-2.5-2.5-2.5S9 19.122 9 20.5zM5 9c2.206 0 4-1.794 4-4S7.206 1 5 1 1 2.794 1 5s1.794 4 4 4zm9 3.5c0-1.378-1.122-2.5-2.5-2.5S9 11.122 9 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm9 0c0-1.378-1.122-2.5-2.5-2.5S18 11.122 18 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm-13 8a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm2 0a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm12 0c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3.002c-.007.001-.013.005-.021.005l-.506.017h-.017a.5.5 0 0 1-.016-.999l.506-.017c.018-.002.035.006.052.007A3.503 3.503 0 0 1 20.5 17c1.93 0 3.5 1.57 3.5 3.5zm-1 0c0-1.378-1.122-2.5-2.5-2.5S18 19.122 18 20.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5z" }));
const react = {
  name: "React",
  icons: [SvgReact]
};
const typescript = {
  name: "TypeScript",
  icons: [SvgTypescript]
};
const csharp = {
  name: "C#",
  icons: [SvgCsharp]
};
const docker = {
  name: "Docker",
  icons: [SvgDocker]
};
const angular = {
  name: "Angular",
  icons: [SvgAngular]
};
const signalr = {
  name: "SignalR",
  icons: [SvgMicrosoft]
};
const googleCloud = {
  name: "Google Cloud Platform",
  icons: [SvgGooglecloud]
};
const mysql = {
  name: "MySQL",
  icons: [SvgMysql]
};
const remix = {
  name: "Remix",
  icons: [SvgRemix]
};
const tailwind = {
  name: "Tailwind CSS",
  icons: [SvgTailwindcss]
};
const prisma = {
  name: "Prisma",
  icons: [SvgPrisma]
};
const sqlite = {
  name: "SQLite",
  icons: [SvgSqlite]
};
const htmlCssJavascript = {
  name: "HTML, CSS, JavaScript",
  icons: [SvgHtml5, SvgCss3, SvgJavascript]
};
const nextjs = {
  name: "Next.js",
  icons: [SvgNextdotjs]
};
const sql = {
  name: "SQL",
  icons: [SvgPostgresql]
};
const postgresql = {
  name: "PostgreSQL",
  icons: [SvgPostgresql]
};
const styledComponents = {
  name: "styled-components",
  icons: [SvgStyledcomponents]
};
const redux = {
  name: "Redux",
  icons: [SvgRedux]
};
const git = {
  name: "Git",
  icons: [SvgGit]
};
const progressiveWebApps = {
  name: "Progressive Web Apps",
  icons: [SvgPwa]
};
const amazonWebServices = {
  name: "Amazon Web Services",
  icons: [SvgAmazonwebservices]
};
const azure = {
  name: "Azure",
  icons: [SvgMicrosoftazure]
};
const githubActions = {
  name: "GitHub Actions",
  icons: [SvgGithubactions]
};
const technologies = [
  typescript,
  react,
  htmlCssJavascript,
  csharp,
  sql,
  mysql,
  postgresql,
  sqlite,
  tailwind,
  styledComponents,
  prisma,
  remix,
  nextjs,
  angular,
  redux,
  progressiveWebApps,
  signalr,
  googleCloud,
  azure,
  amazonWebServices,
  githubActions,
  git,
  docker
];
function _createMdxContent$6(props) {
  const _components = {
    p: "p",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: 'This project was an experiment with 2d ray tracing to produce a 3d environment.The user can move and rotate the camera through a "3D" environment generated from a 2D map of walls.'
    }), "\n", jsx(_components.p, {
      children: 'The project is developed in React.Rays are cast from a camera in 2D, and then the distance of the ray to the nearest wall is used to calculate the displayed height and brightness.This is a technique similar to that used early 3D games such as "Wolfenstein 3D".'
    })]
  });
}
function MDXContent$6(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$6, {
      ...props
    })
  }) : _createMdxContent$6(props);
}
function _createMdxContent$5(props) {
  const _components = {
    p: "p",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: "This project was developed as part of my third year dissertation for University. It is a three tier web application which supports chess games played online between two people, single player games against the computer offline, and offline multiplayer functionality. It is implemented as a PWA which allows for functionality without internet connection (including playing against the computer)."
    }), "\n", jsx(_components.p, {
      children: "This project allowed me to expand and apply my knowledge with technologies such as SignalR, cloud computing and development of PWAs. This project also provided an opportunity to practice and develop my existing skills with ASP.NET web api development, database design and front-end web development."
    })]
  });
}
function MDXContent$5(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$5, {
      ...props
    })
  }) : _createMdxContent$5(props);
}
function _createMdxContent$4(props) {
  const _components = {
    p: "p",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: 'During the COVID-19 lockdown, me and my friends would meet up on video calls and play various online games together. We organised a virtual quiz, and needed some way of working out who answered first. This was the inspiration behind creating this buzzer system, which would allow people to "buzz in" as soon as they knew the answer to the question.'
    }), "\n", jsx(_components.p, {
      children: "I only had a few days to implement the system, so some shortcuts were taken. One example of this is that all storage on the API is done in-memory (instead of using a database) as this was significantly faster to implement, at the cost of scalability. This decision was worth it though, as this system was only intended to be used by a handful of users at a time."
    }), "\n", jsx(_components.p, {
      children: "The core requirements for this system were for it to be simple to invite players to a room, intuitive to use, record and display the order that players buzzed in as well as the time difference between them, and the creator of the room can add and remove points from players depending on if they got the answer correct."
    }), "\n", jsx(_components.p, {
      children: "An extra feature that would be useful to add that was found from using the system during a lockdown quiz is to introduce a customisable time limit after the user presses the buzzer in which they must answer, to prevent buzzing before the player knows the answer."
    })]
  });
}
function MDXContent$4(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$4, {
      ...props
    })
  }) : _createMdxContent$4(props);
}
function _createMdxContent$3(props) {
  const _components = {
    a: "a",
    p: "p",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(_components.p, {
    children: ["My attempt at the ", jsx(_components.a, {
      href: "https://github.com/SebLague/Chess-Challenge",
      children: "SebLague mini-bot chess challenge"
    }), ". The idea of this challenge was to create a chess bot which was as strong as possible, but with a limit of 1024 tokens of source code."]
  });
}
function MDXContent$3(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$3, {
      ...props
    })
  }) : _createMdxContent$3(props);
}
function _createMdxContent$2(props) {
  const _components = {
    a: "a",
    li: "li",
    p: "p",
    ul: "ul",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: "This is my digital portfolio. I've rewritten this portfolio several times using various different frameworks, languages and technologies:"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "First in Next.js"
      }), "\n", jsxs(_components.li, {
        children: ["Then in Remix using ", jsx(_components.a, {
          href: "https://github.com/epicweb-dev/epic-stack",
          children: "the Epic Stack"
        }), ", hosted in the cloud using Fly.io"]
      }), "\n", jsx(_components.li, {
        children: "Then simplified to a regular Remix app using TypeScript, Tailwind CSS and MDX, hosted on a VPS using Dokku"
      }), "\n"]
    }), "\n", jsx(_components.p, {
      children: "I use this portfolio to experiment with and learn about new things."
    })]
  });
}
function MDXContent$2(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$2, {
      ...props
    })
  }) : _createMdxContent$2(props);
}
const projects = [
  {
    slug: "ray-tracing",
    name: "Ray Tracing",
    codeUrl: "https://github.com/matt-winfield/raytracing",
    demoUrl: "https://raytracing.matt-winfield.com/",
    images: [
      {
        url: "/images/ray-tracing-screenshot.webp",
        altText: "Ray tracing screenshot"
      }
    ],
    content: MDXContent$6,
    technologies: [typescript, react]
  },
  {
    slug: "chess",
    name: "Chess",
    codeUrl: "https://github.com/matt-winfield-chess",
    demoUrl: void 0,
    images: [
      {
        url: "/images/chess-screenshot.webp",
        altText: "Chess screenshot"
      }
    ],
    content: MDXContent$5,
    technologies: [typescript, csharp, docker, angular, signalr, googleCloud, mysql]
  },
  {
    slug: "lockdown-buzzer",
    name: "Lockdown Quiz Buzzer",
    codeUrl: "https://github.com/matt-winfield-quiz",
    demoUrl: void 0,
    images: [
      {
        url: "/images/buzzer-screenshot.webp",
        altText: "Buzzer Screenshot"
      }
    ],
    content: MDXContent$4,
    technologies: [typescript, csharp, angular, signalr]
  },
  {
    slug: "mini-chess-bot",
    name: "Mini Chess Bot Challenge",
    codeUrl: "https://github.com/matt-winfield/SebLague-Chess-Challenge",
    demoUrl: void 0,
    images: [
      {
        url: "/images/chess-challenge-screenshot.png",
        altText: "Chess Challenge Screenshot"
      }
    ],
    content: MDXContent$3,
    technologies: [csharp]
  },
  {
    slug: "portfolio",
    name: "Digital Portfolio",
    codeUrl: "https://github.com/matt-winfield/portfolio-remix/",
    demoUrl: "https://www.matt-winfield.com/",
    images: [
      {
        url: "/images/portfolio-screenshot.png",
        altText: "Digital portfolio screenshot"
      }
    ],
    content: MDXContent$2,
    technologies: [typescript, react, remix, docker, tailwind, prisma, sqlite, nextjs]
  }
];
const TechnologyDisplay = forwardRef(
  ({ technology }, ref) => /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      className: "my-1 flex items-center justify-center gap-2 rounded-md bg-card px-3 py-2",
      children: [
        technology.icons && /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center gap-1", children: technology.icons.map((Icon, index) => /* @__PURE__ */ jsx(
          Icon,
          {
            className: "h-[1em] w-[1em] fill-accent-foreground"
          },
          `${technology.name}-${index}`
        )) }),
        /* @__PURE__ */ jsx("span", { children: technology.name })
      ]
    },
    technology.name
  )
);
TechnologyDisplay.displayName = "TechnologyDisplay";
const fallbackImageUrl = "images/default-project-image.png";
function Projects() {
  const [activeProject, setActiveProject] = useState(projects[0].slug);
  const onProjectClick = (slug, event) => {
    var _a;
    setActiveProject(slug);
    if (matchMedia("(min-width: 768px)").matches) return;
    (_a = event.nativeEvent.target) == null ? void 0 : _a.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center"
    });
  };
  return /* @__PURE__ */ jsxs(
    motion.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      className: "container flex flex-col gap-5 overflow-hidden md:flex-row",
      children: [
        /* @__PURE__ */ jsx("div", { className: "flex overflow-x-auto md:flex-col md:overflow-y-auto md:overflow-x-visible", children: projects.map((project) => /* @__PURE__ */ jsx(
          Button,
          {
            variant: "secondary",
            className: cn(
              "mx-1 md:mx-0 md:my-1",
              activeProject === project.slug && "text-accent-foreground"
            ),
            onClick: (e) => onProjectClick(project.slug, e),
            children: project.name
          },
          project.slug
        )) }),
        /* @__PURE__ */ jsx("div", { className: "relative flex-1", children: projects.map((project) => {
          var _a, _b;
          return /* @__PURE__ */ jsxs(
            "div",
            {
              className: cn(
                "flex h-full w-full flex-col items-center transition-opacity",
                project.slug === activeProject ? "opacity-100 delay-100 duration-300" : "pointer-events-none absolute left-0 top-0 opacity-0 duration-200"
              ),
              children: [
                /* @__PURE__ */ jsx("div", { className: "my-2 w-full text-center text-3xl", children: project.name }),
                /* @__PURE__ */ jsx(
                  "img",
                  {
                    className: "my-1 max-h-60 max-w-full",
                    src: project.images.length > 0 ? `${(_a = project.images[0]) == null ? void 0 : _a.url}` : fallbackImageUrl,
                    alt: ((_b = project.images[0]) == null ? void 0 : _b.altText) ?? project.name
                  }
                ),
                /* @__PURE__ */ jsx("div", { className: "flex flex-wrap justify-center gap-1", children: project.technologies.map((technology) => /* @__PURE__ */ jsx(TechnologyDisplay, { technology }, technology.name)) }),
                /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(project.content, {}) }),
                /* @__PURE__ */ jsxs("div", { className: "my-1 flex flex-row gap-2 px-2", children: [
                  project.codeUrl && /* @__PURE__ */ jsx(Button, { asChild: true, children: /* @__PURE__ */ jsx("a", { href: project.codeUrl, className: "text-xl", children: "Code" }) }),
                  project.demoUrl && /* @__PURE__ */ jsx(Button, { asChild: true, children: /* @__PURE__ */ jsx("a", { href: project.demoUrl, className: "text-xl", children: "Demo" }) })
                ] })
              ]
            },
            project.slug
          );
        }) })
      ]
    }
  );
}
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Projects
}, Symbol.toStringTag, { value: "Module" }));
const skillsVariants = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1
  }
};
const MotionTechnologyDisplay = motion(TechnologyDisplay);
function Skills() {
  return /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "mb-3 mt-2 text-4xl font-bold md:mb-5", children: "My Skills" }),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: "hidden",
        animate: "visible",
        transition: { staggerChildren: 0.1 },
        className: "flex max-w-3xl flex-wrap items-center justify-center gap-3 text-lg md:gap-5 md:text-xl",
        children: technologies.map((technology) => /* @__PURE__ */ jsx(
          MotionTechnologyDisplay,
          {
            variants: skillsVariants,
            technology
          },
          technology.name
        ))
      }
    )
  ] }) });
}
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Skills
}, Symbol.toStringTag, { value: "Module" }));
const startOfCareer = /* @__PURE__ */ new Date("2018-09-03");
const experience = [
  {
    id: "senior-software-developer-derivco-sports",
    title: "Senior Software Developer",
    company: "Derivco Sports",
    startDate: /* @__PURE__ */ new Date("2026-02-01T00:00:00.000Z"),
    endDate: void 0
  },
  {
    id: "l2-software-developer-derivco-sports",
    title: "L2 Software Developer",
    company: "Derivco Sports",
    startDate: /* @__PURE__ */ new Date("2022-05-19T00:00:00.000Z"),
    endDate: /* @__PURE__ */ new Date("2026-02-01T00:00:00.000Z")
  },
  {
    id: "l1-software-developer-derivco-sports",
    title: "L1 Software Developer",
    company: "Derivco Sports",
    startDate: /* @__PURE__ */ new Date("2021-03-08T00:00:00.000Z"),
    endDate: /* @__PURE__ */ new Date("2022-05-19T00:00:00.000Z")
  },
  {
    id: "apprentice-software-developer-derivco-sports",
    title: "Apprentice Software Developer",
    company: "Derivco Sports",
    startDate: /* @__PURE__ */ new Date("2018-09-03T00:00:00.000Z"),
    endDate: /* @__PURE__ */ new Date("2021-03-08T00:00:00.000Z")
  },
  {
    id: "software-development-internship-derivco-sports",
    title: "Software Development Internship",
    company: "Derivco Sports",
    startDate: /* @__PURE__ */ new Date("2017-07-03T00:00:00.000Z"),
    endDate: /* @__PURE__ */ new Date("2017-08-18T00:00:00.000Z")
  }
];
const qualifications = [
  {
    id: "clmouev8h0000pvbk4qiw2df5",
    title: "BSc Digital and Technology Solutions (Software Engineering)",
    grade: "First Class Honours",
    institution: "University of Essex"
  },
  {
    id: "clmoufqbg0001pvbkxqwj68tt",
    title: "A-Level Computer Science",
    grade: "A",
    institution: "Kesgrave High School"
  },
  {
    id: "clmoug9yn0002pvbkzq9tlkvu",
    title: "A-Level Mathematics",
    grade: "B",
    institution: "Kesgrave High School"
  },
  {
    id: "clmougtcx0003pvbkjcylqsqv",
    title: "A-Level Physics",
    grade: "B",
    institution: "Kesgrave High School"
  },
  {
    id: "clmouheb70004pvbksimixdhv",
    title: "BTEC Engineering",
    grade: "Distinction*",
    institution: "Kesgrave High School"
  }
];
const getTimeSince = (date) => {
  const nowSeconds = Math.floor(DateTime.now().toSeconds());
  const duration = DateTime.fromSeconds(nowSeconds).diff(DateTime.fromJSDate(date), [
    "years",
    "months",
    "days",
    "hours",
    "minutes",
    "seconds"
  ]);
  return duration.toHuman({
    maximumFractionDigits: 0,
    unitDisplay: "short"
  });
};
const useTimeSince = (date) => {
  const [timeSince, setTimeSince] = useState(getTimeSince(date));
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSince(getTimeSince(date));
    }, 1e3);
    return () => clearInterval(interval);
  }, [date]);
  return timeSince;
};
const ExperienceDateDisplay = ({ startDate, endDate }) => {
  const timeSinceStart = useTimeSince(startDate);
  if (endDate) {
    const duration = DateTime.fromJSDate(endDate).diff(DateTime.fromJSDate(startDate), [
      "years",
      "months",
      "weeks"
    ]);
    const biggestUnit = Object.keys(duration.toObject()).find(
      (key) => (duration.toObject()[key] ?? 0) > 0
    ) ?? "months";
    const formattedDuration = duration.shiftTo(biggestUnit).toHuman({
      maximumFractionDigits: 0,
      unit: biggestUnit
    });
    if (startDate.getFullYear() === endDate.getFullYear()) {
      return /* @__PURE__ */ jsxs(Fragment, { children: [
        startDate.getFullYear(),
        " (",
        formattedDuration,
        ")"
      ] });
    }
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      startDate.getFullYear(),
      " - ",
      endDate.getFullYear(),
      " (",
      formattedDuration,
      ")"
    ] });
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    startDate.getFullYear(),
    " - now (",
    timeSinceStart,
    ")"
  ] });
};
const animationVariants = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1
  }
};
function AboutPage() {
  const now = /* @__PURE__ */ new Date();
  const experienceDuration = DateTime.fromJSDate(now).diff(
    DateTime.fromJSDate(startOfCareer),
    "years"
  );
  const yearsOfExperience = Math.floor(experienceDuration.years);
  return /* @__PURE__ */ jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxs("p", { className: "mx-auto mb-8 mt-2 max-w-3xl text-center text-2xl text-muted-foreground sm:px-5", children: [
      "My name is Matt Winfield. I'm a software developer with over ",
      yearsOfExperience,
      " years of experience. I'm passionate about building high quality software, learning new technologies and helping others."
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-center gap-10 sm:flex-row sm:items-start", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-2 text-2xl", children: "Experience" }),
        /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: "hidden",
            animate: "visible",
            transition: { staggerChildren: 0.1 },
            className: "flex w-fit flex-col gap-5",
            children: experience.map((experience2) => /* @__PURE__ */ jsxs(
              motion.div,
              {
                variants: animationVariants,
                className: "rounded-md bg-card px-3 py-2 text-xl",
                children: [
                  /* @__PURE__ */ jsx("div", { children: experience2.title }),
                  /* @__PURE__ */ jsxs("div", { className: "flex flex-col text-sm text-muted-foreground", children: [
                    /* @__PURE__ */ jsx("span", { children: experience2.company }),
                    /* @__PURE__ */ jsx(
                      ExperienceDateDisplay,
                      {
                        startDate: experience2.startDate,
                        endDate: experience2.endDate
                      }
                    )
                  ] })
                ]
              },
              experience2.id
            ))
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-2 text-2xl", children: "Qualifications" }),
        /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: "hidden",
            animate: "visible",
            transition: { staggerChildren: 0.1 },
            className: "flex w-fit flex-col gap-5",
            children: qualifications.map((qualification) => /* @__PURE__ */ jsxs(
              motion.div,
              {
                variants: animationVariants,
                className: "rounded-md bg-card px-3 py-2 text-xl",
                children: [
                  /* @__PURE__ */ jsx("div", { children: qualification.title }),
                  /* @__PURE__ */ jsxs("div", { className: "text-sm text-muted-foreground", children: [
                    qualification.grade,
                    " - ",
                    qualification.institution
                  ] })
                ]
              },
              qualification.id
            ))
          }
        )
      ] })
    ] })
  ] });
}
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: AboutPage
}, Symbol.toStringTag, { value: "Module" }));
const TagList = ({ tags, className }) => {
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-wrap justify-center gap-2", className), children: tags.map((tag) => /* @__PURE__ */ jsx("div", { className: "rounded bg-card-foreground px-2 py-1", children: tag }, tag)) });
};
const ArticleSummary = ({ article }) => {
  return /* @__PURE__ */ jsxs(Link$1, { to: `/blog/${article.slug}`, className: "group rounded bg-card px-5 py-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row", children: [
      /* @__PURE__ */ jsx("div", { className: "flex-1 text-xl transition-colors group-hover:text-accent-foreground", children: article.title }),
      article.publishedAt && /* @__PURE__ */ jsx("div", { className: "text-sm text-muted-foreground", children: format(new Date(article.publishedAt), "d MMM yyyy") })
    ] }),
    article.description && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: article.description }),
    article.tags && /* @__PURE__ */ jsx(TagList, { tags: article.tags, className: "mt-2" })
  ] });
};
const articles = [
  {
    slug: "full-stack-testing",
    title: "How to approach testing, for a full-stack application",
    description: "My thoughts on approaches and best practices for testing frontend or full-stack applications.",
    publishedAt: /* @__PURE__ */ new Date("2025-08-21"),
    updatedAt: /* @__PURE__ */ new Date("2025-08-21"),
    tags: ["testing", "frontend", "full-stack", "test driven development"]
  },
  {
    slug: "lazy-loading-remix-translations",
    title: "Lazy Loading Translations in Remix using i18next",
    description: "A single large translation file can hurt your loading times. Here's how to split it into multiple namespaces, and only download them when needed.",
    publishedAt: /* @__PURE__ */ new Date("2023-10-22"),
    updatedAt: /* @__PURE__ */ new Date("2023-10-22"),
    tags: ["Remix", "i18next", "i18n", "translations", "localisation", "React", "TypeScript"],
    image: "/images/remix-translations-cover.jpg"
  }
];
const meta = () => {
  return [
    {
      title: "Blog | Matt Winfield",
      description: "Matt Winfield's blog"
    }
  ];
};
function Blog() {
  const now = /* @__PURE__ */ new Date();
  const experienceDuration = DateTime.fromJSDate(now).diff(
    DateTime.fromJSDate(startOfCareer),
    "years"
  );
  const yearsOfExperience = Math.floor(experienceDuration.years);
  return /* @__PURE__ */ jsxs("div", { className: "container flex flex-col items-center", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex w-full flex-col items-center justify-center gap-2", children: [
      /* @__PURE__ */ jsxs("h1", { className: "flex w-full flex-col gap-2 text-center text-5xl sm:flex-row sm:justify-center", children: [
        /* @__PURE__ */ jsx("span", { children: "Matt Winfield" }),
        /* @__PURE__ */ jsx("span", { className: "hidden sm:block", children: " - " }),
        /* @__PURE__ */ jsx("span", { className: "text-3xl text-muted-foreground sm:text-5xl sm:text-foreground", children: "Blog" })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "my-1 max-w-2xl text-center text-2xl text-muted-foreground", children: [
        "I'm a software engineer with over ",
        yearsOfExperience,
        " years of experience. I'm passionate about building high quality software and always improving. This blog is where I share the things I've learnt."
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "my-3 flex w-full max-w-3xl flex-col gap-2", children: articles.map((article) => /* @__PURE__ */ jsx(ArticleSummary, { article }, article.slug)) })
  ] });
}
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Blog,
  meta
}, Symbol.toStringTag, { value: "Module" }));
const AnimatedGradients = () => {
  const [scope, animate] = useAnimate();
  const x1 = useMotionValue(90);
  const y1 = useMotionValue(80);
  const x2 = useMotionValue(10);
  const y2 = useMotionValue(20);
  const background = useMotionTemplate`radial-gradient(at ${x1}% ${y1}%, rgb(240, 109, 0), transparent 70%),
        radial-gradient(at ${x2}% ${y2}%, rgb(62, 245, 220), transparent 70%)`;
  useEffect(() => {
    animate(x1, 55, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 5
    });
    animate(y1, 20, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 10
    });
    animate(x2, 40, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 8
    });
    animate(y2, 80, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 12
    });
  }, [animate, x1, y1, x2, y2]);
  return /* @__PURE__ */ jsxs("div", { className: "h-full w-full overflow-hidden", children: [
    /* @__PURE__ */ jsx(
      motion.div,
      {
        className: "fixed left-0 top-0 -z-10 h-full w-full",
        ref: scope,
        initial: { opacity: 0 },
        whileInView: { opacity: 1 },
        style: {
          background
        }
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "container flex h-full items-center justify-center md:justify-start", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center md:items-start", children: [
      /* @__PURE__ */ jsx("div", { className: "text-center text-5xl font-bold md:text-7xl", children: "Matt Winfield" }),
      /* @__PURE__ */ jsx("div", { className: "text-center text-2xl text-muted-foreground md:text-3xl", children: "Software Developer" })
    ] }) })
  ] });
};
const SidebarGradient = () => {
  const [scope, animate] = useAnimate();
  const opacity = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(at 100% 100%, rgba(62, 245, 220, ${opacity}), transparent 70%)`;
  useEffect(() => {
    animate(opacity, 0.3, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 5
    });
  }, [animate, opacity]);
  return /* @__PURE__ */ jsx(
    motion.div,
    {
      className: "absolute left-0 top-0 -z-10 h-full w-full",
      ref: scope,
      style: {
        background
      }
    }
  );
};
const StyledLink = forwardRef((props, ref) => /* @__PURE__ */ jsxs("span", { className: "group relative duration-500 hover:scale-125 hover:transition-transform", children: [
  /* @__PURE__ */ jsx(Link$1, { className: "text-xl lg:text-3xl", ref, ...props }),
  /* @__PURE__ */ jsx(motion.div, { className: "absolute -bottom-1 h-[2px] w-full scale-x-0 bg-accent-foreground transition-transform group-hover:scale-x-100" })
] }));
StyledLink.displayName = "StyledLink";
const MotionLink = motion(StyledLink);
const linkVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
};
function Index() {
  return /* @__PURE__ */ jsxs("main", { className: "container relative h-full", children: [
    /* @__PURE__ */ jsx(AnimatedGradients, {}),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: "hidden",
        animate: "visible",
        className: `fixed bottom-0 left-1/2 right-0 z-10 w-full -translate-x-1/2 rounded-t-xl lg:bottom-auto lg:left-auto lg:top-0 lg:h-full lg:w-fit lg:translate-x-0 lg:rounded-l-xl lg:rounded-t-none`,
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: `flex h-full w-full flex-wrap justify-center gap-x-6 gap-y-1 rounded-t-xl bg-gray-900 bg-opacity-10 bg-clip-padding px-5 py-5 pb-7 backdrop-blur-[150px] backdrop-filter lg:flex-col lg:items-end lg:gap-y-6 lg:pr-20 2xl:pr-52`,
            children: [
              /* @__PURE__ */ jsx(SidebarGradient, {}),
              /* @__PURE__ */ jsx(MotionLink, { variants: linkVariants, to: "/blog", children: /* @__PURE__ */ jsx(motion.div, { children: "Blog" }) }),
              /* @__PURE__ */ jsx(MotionLink, { variants: linkVariants, to: "/about", children: /* @__PURE__ */ jsx(motion.div, { layoutId: "about-title", children: "About" }) }),
              /* @__PURE__ */ jsx(MotionLink, { variants: linkVariants, to: "/projects", children: /* @__PURE__ */ jsx(motion.div, { layoutId: "projects", children: "Projects" }) }),
              /* @__PURE__ */ jsx(MotionLink, { variants: linkVariants, to: "/skills", children: /* @__PURE__ */ jsx(motion.div, { layoutId: "skills", children: "Skills" }) })
            ]
          }
        )
      }
    )
  ] });
}
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Index
}, Symbol.toStringTag, { value: "Module" }));
function NotFoundMessage({ backLinkClassName }) {
  const location = useLocation();
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3", children: [
      /* @__PURE__ */ jsx("h1", { children: "We can't find this page:" }),
      /* @__PURE__ */ jsx("pre", { className: "whitespace-pre-wrap break-all text-body-lg", children: location.pathname })
    ] }),
    /* @__PURE__ */ jsxs(Link$1, { to: "/", className: backLinkClassName, children: [
      /* @__PURE__ */ jsx(ChevronLeft, {}),
      /* @__PURE__ */ jsx("span", { children: "Back to home" })
    ] })
  ] });
}
async function loader$1() {
  throw new Response("Not found", { status: 404 });
}
function NotFound() {
  return /* @__PURE__ */ jsx(ErrorBoundary, {});
}
function ErrorBoundary() {
  return /* @__PURE__ */ jsx(GeneralErrorBoundary, { statusHandlers });
}
const statusHandlers = {
  404: () => /* @__PURE__ */ jsx(NotFoundMessage, { backLinkClassName: "flex items-center gap-1 text-sm" })
};
const route7 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary,
  default: NotFound,
  loader: loader$1
}, Symbol.toStringTag, { value: "Module" }));
const syntaxHighlightingStyles = "/assets/syntax-highlighting-CgqLc6W6.css";
const links = () => {
  return [{ rel: "stylesheet", href: syntaxHighlightingStyles, as: "style" }].filter(Boolean);
};
const loader = async ({ request }) => {
  const pathName = new URL(request.url).pathname;
  const articleSlug = pathName.toLowerCase().split("/").pop();
  const article = articles.find((a) => a.slug.toLowerCase() === articleSlug);
  if (!article) {
    throw new Response("Not Found", { status: 404 });
  }
  return { article };
};
const ArticleLayout = () => {
  const { article } = useLoaderData();
  const { imageRef, imageClasses, props } = useImageFadeIn();
  return /* @__PURE__ */ jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-2", children: /* @__PURE__ */ jsxs(Link$1, { to: "/blog", className: "flex gap-1", children: [
      /* @__PURE__ */ jsx(ChevronLeft, {}),
      /* @__PURE__ */ jsx("span", { children: "Back to blog" })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "relative my-8 flex flex-col items-center gap-3 pb-2", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-center text-5xl", children: article.title }),
      /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center", children: article.tags && /* @__PURE__ */ jsx(TagList, { tags: article.tags }) }),
      /* @__PURE__ */ jsx("div", { className: "absolute bottom-0 left-0 right-0 h-px", children: /* @__PURE__ */ jsx("div", { className: "h-full w-full animate-pulse bg-gradient-to-r from-transparent via-accent-foreground to-transparent [animation-duration:4s]" }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-col items-center", children: /* @__PURE__ */ jsxs("div", { className: "w-full sm:w-4/5", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-3 text-sm text-muted-foreground", children: [
        article.publishedAt && /* @__PURE__ */ jsxs("div", { children: [
          "Published ",
          format(article.publishedAt, "d MMM yyyy")
        ] }),
        article.updatedAt && article.publishedAt !== article.updatedAt && /* @__PURE__ */ jsxs("div", { children: [
          "Updated ",
          format(article.updatedAt, "d MMM yyyy")
        ] })
      ] }),
      article.image && /* @__PURE__ */ jsx("div", { className: "my-3", children: /* @__PURE__ */ jsx(
        "img",
        {
          className: cn("h-48 w-full object-cover sm:h-[30vh]", imageClasses),
          ref: imageRef,
          src: article.image,
          alt: "",
          ...props
        }
      ) }),
      /* @__PURE__ */ jsx("div", { className: "text-lg", children: /* @__PURE__ */ jsx(Outlet, {}) })
    ] }) })
  ] });
};
const route8 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: ArticleLayout,
  links,
  loader
}, Symbol.toStringTag, { value: "Module" }));
function _createMdxContent$1(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
    code: "code",
    em: "em",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: "Automated testing is an essential part of modern web development, allowing developers to produce code and deploy frequently with confidence.\nAs AI tools become more prevalent, and humans are less involved in the writing of code, it becomes even more important to have comprehensive testing in place."
    }), "\n", jsx(_components.p, {
      children: "This article will summarise my thoughts on how developers should approach testing, focused on frontend and full-stack applications."
    }), "\n", jsx(_components.h2, {
      children: "Tests should reflect the user experience"
    }), "\n", jsx(_components.p, {
      children: "Tests should be written from the perspective of the user, and know as little about implementation details as possible."
    }), "\n", jsx(_components.p, {
      children: "This means that tests should be written in a way that reflects how a user would interact with the application. For example:"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsxs(_components.li, {
        children: ['Click the button with text "OK", then the modal should close', "\n", jsxs(_components.ul, {
          children: ["\n", jsxs(_components.li, {
            children: [jsx(_components.strong, {
              children: "NOT"
            }), ' When the button with ID "submit-button" is clicked, then the modal should close']
          }), "\n", jsxs(_components.li, {
            children: [jsx(_components.strong, {
              children: "NOT"
            }), " When the button is clicked, then a ", jsx(_components.code, {
              children: "closeModal"
            }), " function is called/action is dispatched"]
          }), "\n", jsxs(_components.li, {
            children: [jsx(_components.strong, {
              children: "NOT"
            }), " When the button is clicked, then the ", jsx(_components.code, {
              children: "modalMock.close"
            }), " function is called"]
          }), "\n"]
        }), "\n"]
      }), "\n"]
    }), "\n", jsx(_components.p, {
      children: "This approach ensures that tests are resilient to changes in the implementation details - the component can be refactored without having to update the tests."
    }), "\n", jsx(_components.p, {
      children: "If you have to mock implementation details, then you are coupling the tests to the implementation, and they will break when the implementation changes."
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "Only network requests, databases, randomness, time, and third-party systems should be mocked."
      }), "\n", jsx(_components.li, {
        children: "Do not mock implementation details of your own code, such as functions, components, or classes."
      }), "\n", jsx(_components.li, {
        children: "Avoid mocking third-party libraries unless absolutely necessary, as this ties the tests to the specific implementation of that library."
      }), "\n"]
    }), "\n", jsx(_components.p, {
      children: "If you have to change tests when you change the implementation, then those tests provide no confidence that your change is safe, and are just a maintenance burden that slows down development."
    }), "\n", jsx(_components.h2, {
      children: "Favour integration tests over unit tests"
    }), "\n", jsx(_components.p, {
      children: "Integration tests are tests that cover multiple components or parts of the application working together, rather than testing a single component or function in isolation."
    }), "\n", jsx(_components.p, {
      children: "It's better to write tests for the highest level component possible, than for each individual component and function."
    }), "\n", jsx(_components.p, {
      children: "This relates to the previous idea - This allows refactoring without having to update tests."
    }), "\n", jsx(_components.p, {
      children: "And if you have low-level pure function tests, whose logic is also covered by tests of a higher level component, then you should delete them - They are only a maintenance burden."
    }), "\n", jsxs(_components.blockquote, {
      children: ["\n", jsx(_components.p, {
        children: `"Many people freak out at throwing away tests, but you should if they don't buy you anything. If the same thing is tested multiple ways, that's coupling, and coupling costs."`
      }), "\n", jsx(_components.p, {
        children: jsxs(_components.em, {
          children: ["Kent Beck - ", jsx(_components.a, {
            href: "https://martinfowler.com/articles/is-tdd-dead/",
            children: "https://martinfowler.com/articles/is-tdd-dead/"
          })]
        })
      }), "\n"]
    }), "\n", jsx(_components.h2, {
      children: "Test run speed is vital"
    }), "\n", jsx(_components.p, {
      children: "Tests must run quickly, otherwise developers will not run them as part of their workflow."
    }), "\n", jsx(_components.p, {
      children: "Running tests for a specific feature or small changes should take seconds on a local machine."
    }), "\n", jsx(_components.p, {
      children: "Running the full test suite should take a maximum of 10 minutes."
    }), "\n", jsx(_components.p, {
      children: "For this reason, it's important that the majoring of tests are integration or unit tests that do not run with a full browser/server environment."
    }), "\n", jsx(_components.p, {
      children: "Save end-to-end tests for critical user journeys."
    }), "\n", jsx(_components.h2, {
      children: "Categorising tests by type is not important"
    }), "\n", jsx(_components.p, {
      children: "It's common to categorise tests by type, such as unit tests, component tests, integration tests, smoke tests, end-to-end tests, etc."
    }), "\n", jsx(_components.p, {
      children: 'Nobody seems to agree on the exact definition on what is a "unit" vs "component", and how high-level a test can be before it becomes an "integration test".'
    }), "\n", jsx(_components.p, {
      children: "For example, a test for a React component which renders some other components"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "Some say it's a unit test because it's a single thing that you can construct in one line with a single interface and outputs (The buttons/text within the rendered output)."
      }), "\n", jsx(_components.li, {
        children: "Some say it's a component test because you're rendering a component and it's not purely logic (there's UI, state, the React framework etc.)."
      }), "\n", jsx(_components.li, {
        children: "Some say it's an integration test because you are combining multiple components into another system."
      }), "\n"]
    }), "\n", jsx(_components.p, {
      children: "I think trying to agree on a name for this is a waste of time. I don't care what label you want to put on this test. It does not change how the test is written, just keep it as user-focused as possible."
    }), "\n", jsx(_components.h2, {
      children: "Test stability is critical"
    }), "\n", jsx(_components.p, {
      children: "Tests should be stable and not flake or fail intermittently. Flaky tests erode trust in the test suite and slow down development."
    }), "\n", jsx(_components.p, {
      children: "For end-to-end tests, your entire infrastructure (frontend, APIs and databases) should be able to be deployed in a docker stack, so that the tests always will be consistent."
    }), "\n", jsx(_components.p, {
      children: "Any dependencies that cannot be included in the stack (e.g. third party APIs) should be mocked."
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "Consider writing contract tests for those mocked dependencies that assert that they conform to the expected API."
      }), "\n"]
    }), "\n", jsx(_components.h2, {
      children: "Use test-driven development (most of the time)"
    }), "\n", jsx(_components.p, {
      children: "Test-driven development is the process of writing tests before writing the code that implements the feature."
    }), "\n", jsx(_components.p, {
      children: "This is a great way to ensure that tests are written from the user's perspective, and that they do not depend on implementation details."
    }), "\n", jsx(_components.p, {
      children: "This also ensures high test coverage, as you are writing tests for every feature as you implement it."
    }), "\n", jsx(_components.h3, {
      children: "Great use cases for tdd"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "Fixing a bug"
      }), "\n", jsx(_components.li, {
        children: "Pure functions (mainly utility libraries, or packages/libraries with public API e.g. A/B testing library)"
      }), "\n", jsx(_components.li, {
        children: "(Well-Defined) UI components with design specifications"
      }), "\n", jsxs(_components.li, {
        children: ["API endpoints", "\n", jsxs(_components.ul, {
          children: ["\n", jsx(_components.li, {
            children: "This really extends to anything with clearly defined inputs and outputs - Mock as little as possible (don't mock third party libraries, do mock network requests)"
          }), "\n"]
        }), "\n"]
      }), "\n"]
    }), "\n", jsx(_components.h3, {
      children: "When not to use TDD"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsxs(_components.li, {
        children: ["Experimental UI components or prototypes", "\n", jsxs(_components.ul, {
          children: ["\n", jsx(_components.li, {
            children: "If there is a rough idea of the feature functionality but we want to play with it, it's impractical to TDD - Writing tests for logic first before writing any UI code may encourage overly complex implementation. In this situation, it's best to experiment with the UI components/flow first (with no-op or very basic logic handlers), then write UI level tests for the logic, then implement the logic. This still achieves the same end result of good test coverage, and high level tests that are not tied to the implementation details."
          }), "\n"]
        }), "\n"]
      }), "\n", jsxs(_components.li, {
        children: ["Exploratory development/Proof of Concept", "\n", jsxs(_components.ul, {
          children: ["\n", jsx(_components.li, {
            children: "TDD forces you to decide on the interface a solution will have upfront - This is not what we want when quickly exploring multiple potential solutions to a problem."
          }), "\n", jsx(_components.li, {
            children: "In this case we do not want to limit our ability to rapidly experiment with different ideas."
          }), "\n"]
        }), "\n"]
      }), "\n", jsxs(_components.li, {
        children: ["Tooling/scripts", "\n", jsxs(_components.ul, {
          children: ["\n", jsx(_components.li, {
            children: 'Often there are some helper scripts or tools that are written to help out developers, generate documentation or reports etc. These are often some variation of "read files from file system, extract information, write new files", and due to the heavy filesystem reliance would be overly cumbersome to write tests for, and as long as this is only for internal use/not a production system they would not provide much value. If it has complicated logic I might write tests for those functions, but not the file reading/writing.'
          }), "\n"]
        }), "\n"]
      }), "\n"]
    }), "\n", jsx(_components.h3, {
      children: "Be careful not to take TDD too far"
    }), "\n", jsx(_components.p, {
      children: `Some people take the "red-green-refactor" approach too strictly, and write very small tests and then very minimal logic for that test, and don't take the time to consider the bigger picture and flexibility for future changes.
It's best to write high-level tests that focus on user behaviour and outcomes, rather than individual functions and components.`
    })]
  });
}
function MDXContent$1(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent$1, {
      ...props
    })
  }) : _createMdxContent$1(props);
}
function FullStackTesting() {
  return /* @__PURE__ */ jsx(MDXContent$1, {});
}
const route9 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: FullStackTesting
}, Symbol.toStringTag, { value: "Module" }));
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    figure: "figure",
    h1: "h1",
    h2: "h2",
    img: "img",
    li: "li",
    ol: "ol",
    p: "p",
    pre: "pre",
    span: "span",
    strong: "strong",
    ul: "ul",
    ...useMDXComponents(),
    ...props.components
  };
  return jsxs(Fragment, {
    children: [jsx(_components.p, {
      children: `Using one translation file per language with all of your app's translations may greatly increase page loading time, as the client needs to download every translation regardless of if they are used on the page being loaded. By splitting the translations into multiple "namespaces", we can divide them over several smaller files, and only download the ones we need for the page the user is requesting. Then when the user changes page, we can lazy load any new namespaces that are needed for the new route that they haven't already downloaded before showing the next page.`
    }), "\n", jsxs(_components.p, {
      children: ["We're going to use ", jsx(_components.a, {
        href: "https://github.com/sergiodxa/remix-i18next",
        children: "remix-18next"
      }), " to handle our translations in this project. As a bonus, we'll set up the project to give us compile-time type safety on our namespaces and translation keys, so we can't accidentally use a namespace/key that doesn't exist (and also give us editor autocompletion!)."]
    }), "\n", jsxs(_components.p, {
      children: [jsx(_components.strong, {
        children: "In a rush?"
      }), " Skip straight to the completed code here: ", jsx(_components.a, {
        href: "https://github.com/matt-winfield/remix-translations-example",
        children: "https://github.com/matt-winfield/remix-translations-example"
      })]
    }), "\n", jsx(_components.h1, {
      children: "Aims"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsx(_components.li, {
        children: "Be able to translate our app into multiple languages"
      }), "\n", jsx(_components.li, {
        children: "Be able to split our translations into multiple files, and only download them as and when we need them."
      }), "\n", jsx(_components.li, {
        children: "Full type-safety for namespaces and translation keys, to avoid typos and to give us auto-complete in the editor."
      }), "\n"]
    }), "\n", jsx(_components.h2, {
      children: "Step 1: Create a new project"
    }), "\n", jsxs(_components.p, {
      children: ["If you already have a Remix project, you can skip this step. I'm going to use the ", jsx(_components.a, {
        href: "https://github.com/epicweb-dev/epic-stack",
        children: "Epic Stack template"
      }), " as a starting point, as it comes with many sensible defaults for configuration, but these steps\nshould work with any Remix project."]
    }), "\n", jsx(_components.p, {
      children: "Create a Remix project using:"
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "sh",
        "data-theme": "github-dark-dimmed",
        children: jsx(_components.code, {
          "data-language": "sh",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "npx"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: " create-remix@latest"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " --install"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " --init-script"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " --git-init"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " --template"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: " epicweb-dev/epic-stack"
            })]
          })
        })
      })
    }), "\n", jsx(_components.p, {
      children: 'And fill in the prompt for the name, answer "no" to the prompt to set up deployment. This will download all the dependencies and create your Remix project.'
    }), "\n", jsxs(_components.p, {
      children: [jsx(_components.code, {
        children: "cd"
      }), " into your project and run ", jsx(_components.code, {
        children: "npm run dev"
      }), " to start the server. Navigate to ", jsx(_components.a, {
        href: "http://localhost:3000",
        children: "http://localhost:3000"
      }), " and you should see the landing page!"]
    }), "\n", jsx(_components.h2, {
      children: "Step 2: Add dependencies"
    }), "\n", jsxs(_components.p, {
      children: ["Next, run ", jsx(_components.code, {
        children: "npm install remix-i18next i18next react-i18next i18next-browser-languagedetector i18next-http-backend i18next-fs-backend"
      }), " to install ", jsx(_components.code, {
        children: "remix-i18next"
      }), ", ", jsx(_components.code, {
        children: "i18next"
      }), " and some of the other dependencies we need for this project, such as ", jsx(_components.code, {
        children: "i18next-http-backend"
      }), " which we will use on the client-side to lazily fetch translations we don't have yet, and ", jsx(_components.code, {
        children: "i18next-fs-backend"
      }), " which we will use on the server-side to load translation files for the inital render."]
    }), "\n", jsxs(_components.p, {
      children: ["In the ", jsx(_components.code, {
        children: "remix.config.js"
      }), " file, add ", jsx(_components.code, {
        children: "remix-18next"
      }), " and ", jsx(_components.code, {
        children: "accept-language-parser"
      }), " to ", jsx(_components.code, {
        children: "serverDependenciesToBundle."
      }), " This is to ensure these packages are included in the server bundle, as they aren't by default in Remix 2.0:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { flatRoutes } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "remix-flat-routes"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "/**"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: " * "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "@type"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " {import('@remix-run/dev').AppConfig}"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: " */"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  cacheDirectory: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"./node_modules/.cache/remix"'
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  ignoredRouteFiles: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"**/*"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "]"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  serverModuleFormat: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"esm"'
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  serverPlatform: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"node"'
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  serverDependenciesToBundle: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"remix-i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"accept-language-parser"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "]"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  tailwind: "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "true"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  postcss: "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "true"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  watchPaths: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"./tailwind.config.ts"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "]"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "  routes"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "async"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ("
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "defineRoutes"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "=>"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    return"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " flatRoutes"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"routes"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", defineRoutes, {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      ignoredRouteFiles: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '".*"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"**/*.css"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"**/*.test.{js,jsx,ts,tsx}"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"**/__*.*"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "],"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    });"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  }"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          })]
        })
      })
    }), "\n", jsx(_components.h2, {
      children: "Step 3: Create some translation files"
    }), "\n", jsxs(_components.p, {
      children: ["In the ", jsx(_components.code, {
        children: "public"
      }), " folder of your project, create a ", jsx(_components.code, {
        children: "locales"
      }), ' folder containing two subfolders "en" (for English) and "es" (for Spanish). Your folder structure should look something like this:']
    }), "\n", jsx(_components.p, {
      children: jsx(_components.img, {
        src: "/images/remix-translations-folder-structure.png",
        alt: "Folder structure"
      })
    }), "\n", jsxs(_components.p, {
      children: ['Now create a "common.json" and "first-feature.json" file, in both the ', jsx(_components.code, {
        children: "en"
      }), " folder and the ", jsx(_components.code, {
        children: "es"
      }), " folder. Each file corresponds to a namespace with the same name. Namespaces should be kept quite small, allowing the client to only download the translations that are needed for the page the user is currently on."]
    }), "\n", jsx(_components.p, {
      children: 'In this case, "common" is intended for translations that are used across nearly all pages and in many features (such as "OK", "Continue" etc.), which we will later make the default namespace. "first-feature" is intended to represent translations that are only used by a specific feature, and may only be needed on a few pages in your app. (In a "real world" app, this namespace would be named to match the feature(s) using it, or reflect the type of translations that are contained within it).'
    }), "\n", jsxs(_components.p, {
      children: ["In ", jsx(_components.code, {
        children: "en/common.json"
      }), ", place the following contents:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "json",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "json",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "title"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"Hello, world!"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "subtitle"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"Testing translations!"'
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["In ", jsx(_components.code, {
        children: "es/common.json"
      }), ":"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "json",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "json",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "title"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"¡Hola Mundo!"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "subtitle"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"¡Probando traducciones!"'
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["In ", jsx(_components.code, {
        children: "en/first-feature.json"
      }), ", place the following contents:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "json",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "json",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "test"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"Test"'
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["In ", jsx(_components.code, {
        children: "es/first-feature.json"
      }), ", place the following contents:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "json",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "json",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: '  "test"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ": "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"Prueba"'
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsx(_components.h2, {
      children: "Step 4: Configure remix-18next"
    }), "\n", jsxs(_components.p, {
      children: ["In the ", jsx(_components.code, {
        children: "app"
      }), " folder, create an ", jsx(_components.code, {
        children: "i18n.ts"
      }), " file with the following contents:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " {"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // This is the list of languages your application supports"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  supportedLngs: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"en"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"es"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "]"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // This is the language you want to use in case"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // if the user language is not in the supportedLngs"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  fallbackLng: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"en"'
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // The default namespace to use if not specified"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  defaultNS: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"common"'
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // Suspense is important, it prevents the page from loading until we have the translations"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  react: { useSuspense: "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "true"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " }"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: ","
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["This file is used to configure ", jsx(_components.code, {
        children: "i18next"
      }), ". The ", jsx(_components.code, {
        children: "useSuspense: true"
      }), ' option is important - Remix with React 18 supports Suspense, which will prevent page navigation until we have loaded the correct translations for the page. Without this, the page might render before we have lazy-loaded all the translations used on the page, so the content might "flash" with invalid content before loading in the correct translation.']
    }), "\n", jsxs(_components.p, {
      children: ["Also inside the ", jsx(_components.code, {
        children: "app"
      }), " folder, create an ", jsx(_components.code, {
        children: "i18next.server.ts"
      }), " file with the following contents:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { resolve } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "node:path"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " Backend "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next-fs-backend"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { RemixI18Next } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "remix-i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18n "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "#app/i18n.ts"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "let"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " new"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " RemixI18Next"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "({"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  detection: {"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    supportedLanguages: i18n.supportedLngs,"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    fallbackLanguage: i18n.fallbackLng,"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  },"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  i18next: {"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    ..."
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "i18n,"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    backend: {"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      loadPath: "
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "resolve"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"./public/locales/{{lng}}/{{ns}}.json"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "),"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    },"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  },"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  plugins: [Backend],"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "});"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next;"
            })]
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["This is the configuration that will run on the server-side to get the translations for the initial page render, so that the client doesn't have to fetch them. This is using the ", jsx(_components.code, {
        children: "18next-fs-backend"
      }), " plugin to read the JSON files from the file system."]
    }), "\n", jsxs(_components.p, {
      children: ["Now update ", jsx(_components.code, {
        children: "entry.client.tsx"
      }), " with the following code:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "tsx",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "tsx",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { RemixBrowser } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "@remix-run/react"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " *"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " as"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "type"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18n "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "as"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18nType, "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "type"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " Module } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " LanguageDetector "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next-browser-languagedetector"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " Backend "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next-http-backend"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { startTransition, StrictMode } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "react"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { hydrateRoot } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "react-dom/client"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { I18nextProvider, initReactI18next } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "react-i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { getInitialNamespaces } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "remix-i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18n "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "#app/i18n.ts"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "if"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ("
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "ENV"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "."
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "MODE"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ==="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "production"'
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " &&"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " ENV"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "."
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "SENTRY_DSN"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"./utils/monitoring.client.tsx"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "then"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(({ "
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "init"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " }) "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "=>"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " init"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "());"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "async"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " function"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " hydrate"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "() {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  await"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "use"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(initReactI18next) "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Tell i18next to use the react-i18next plugin"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "use"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(LanguageDetector "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "as"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " unknown"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " as"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " Module"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Setup a client-side language detector"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "use"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(Backend) "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Setup your backend"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "init"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "({"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "      ..."
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "i18n, "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// spread the configuration"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "      // This function detects the namespaces your routes rendered while SSR use"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      ns: "
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "getInitialNamespaces"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(),"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      backend: { loadPath: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"/locales/{{lng}}/{{ns}}.json"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " },"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      detection: {"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "        // Here only enable htmlTag detection, we'll detect the language only"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "        // server-side with remix-i18next, by using the `<html lang>` attribute"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "        // we can communicate to the client the language detected server-side"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        order: ["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"htmlTag"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "],"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "        // Because we only use htmlTag, there's no reason to cache the language"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "        // on the browser, so we disable it"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        caches: [],"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      },"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    });"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "  startTransition"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(() "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "=>"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "    hydrateRoot"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      document,"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "I18nextProvider"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " i18n"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "={"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "i18next "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "as"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " unknown"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " as"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " i18nType"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "StrictMode"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "          <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "RemixBrowser"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " />"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "StrictMode"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "I18nextProvider"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">,"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    );"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  });"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "if"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " (window.requestIdleCallback) {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  window."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "requestIdleCallback"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(hydrate);"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "} "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "else"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // Safari doesn't support requestIdleCallback"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // https://caniuse.com/requestidlecallback"
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  window."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "setTimeout"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(hydrate, "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "1"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ");"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["This is modified slightly from the remix-i18next setup guide. This configures i18next to detect the users language, and wrap your app with an ", jsx(_components.code, {
        children: "I18nextProvider"
      }), " (which is used by react-i18next to get the configuration). I'm doing some strange things with the types with ", jsx(_components.code, {
        children: "as unknown as ..."
      }), " in some places here, Remix 2.0 currently gets confused about the types of these modules so we have to force them to be the right type (this is only an issue with compilation, the runtime code works fine)."]
    }), "\n", jsxs(_components.p, {
      children: ["Now update ", jsx(_components.code, {
        children: "entry.server.tsx"
      }), " with the following content:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "tsx",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "tsx",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " async"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " function"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " handleRequest"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "..."
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "args"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " DocRequestArgs) "
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "    // ..."
            })
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    const"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " callbackName"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " isbot"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(request.headers."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "get"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'user-agent'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "))"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    ?"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: " 'onAllReady'"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    :"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: " 'onShellReady'"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    let"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " instance "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " createInstance"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "()"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    let"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " lng "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " await"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "getLocale"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(request)"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    let"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ns "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "getRouteNamespaces"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(remixContext)"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    await"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " instance"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "use"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(initReactI18next) "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Tell our instance to use react-i18next"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "use"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(Backend) "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Setup our backend"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        ."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "init"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "({"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "            ..."
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "i18n, "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// spread the configuration"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            lng, "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// The locale we detected above"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            ns, "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// The namespaces the routes about to render wants to use"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            backend: { loadPath: "
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "resolve"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'./public/locales/{{lng}}/{{ns}}.json'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") },"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                })"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    const"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " nonce"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " String"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(loadContext.cspNonce) "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "??"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " undefined"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "    return"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " new"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " Promise"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "async"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ("
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "resolve"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "reject"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "=>"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "        let"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " didError "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " false"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "		const"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " timings"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " makeTimings"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'render'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'renderToPipeableStream'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "        const"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "pipe"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "abort"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " renderToPipeableStream"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "NonceProvider"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " value"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "={"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "nonce"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "I18nextProvider"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " i18n"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "={"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "instance"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                    <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "RemixServer"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " context"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "={"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "remixContext"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " url"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "={"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "request.url"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " />"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            "data-highlighted-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "I18nextProvider"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "             </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "NonceProvider"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">,"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "         // ..."
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["This configures the server-side to find the browser language from the request object, and wrap the app in an ", jsx(_components.code, {
        children: "I18nextProvider"
      }), " with the i18n instance in the correct language, reading the translation files from the file system."]
    }), "\n", jsxs(_components.p, {
      children: ["Finally, in ", jsx(_components.code, {
        children: "root.tsx,"
      }), " add the locale to the ", jsx(_components.code, {
        children: "loader"
      }), " function (if you don't have a root loader, you'll need to create this. It's already created in the epic stack template):"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "./i18next.server.ts"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// ..."
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " async"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " function"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " loader"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "({ "
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "request"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " }"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " DataFunctionArgs"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ") {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  const"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " locale"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ="
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " await"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " i18next."
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "getLocale"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(request);"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "  // ... Other stuff you might need to load in your root loader"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  return"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " json"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "({"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    locale,"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "    // ... Anything else your loader was returning"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  });"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsx(_components.h1, {
      children: "Usage"
    }), "\n", jsxs(_components.p, {
      children: ["That was a lot of configuration! But now everything is ready to use, so let's add some translations to the home page. To do this, we use the ", jsx(_components.code, {
        children: "useTranslation()"
      }), " hook from ", jsx(_components.code, {
        children: "react-i18next"
      }), "."]
    }), "\n", jsxs(_components.p, {
      children: ["Edit the ", jsx(_components.code, {
        children: "index"
      }), " page of your application. For most Remix apps this will be directly in the ", jsx(_components.code, {
        children: "app/routes"
      }), " folder, but if you're using the Epic Stack template like me, this is located at ", jsx(_components.code, {
        children: "app/routes/marketing+/index.tsx"
      }), ". Change the content to this code:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "tsx",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "tsx",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "type"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " MetaFunction } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "@remix-run/node"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { useTranslation } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "react-i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " const"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " meta"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " MetaFunction"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " ="
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " () "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "=>"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " [{ title: "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"Epic Notes"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " }];"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " function"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " Index"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "() "
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  const"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " useTranslation"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "();"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  return"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ("
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "main"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"relative min-h-screen sm:flex sm:items-center sm:justify-center"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"relative sm:pb-16 sm:pt-8"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"mx-auto max-w-7xl sm:px-6 lg:px-8"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "          <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"relative shadow-xl sm:overflow-hidden sm:rounded-2xl"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"absolute inset-0"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "              <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"absolute inset-0 bg-[color:rgba(30,23,38,0.5)] mix-blend-multiply"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " />"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"lg:pt-18 relative px-4 pb-8 pt-8 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8 lg:pb-20"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "              <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "h1"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"text-center text-mega font-extrabold tracking-tight sm:text-8xl lg:text-9xl"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "span"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "{"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"title"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "</"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "span"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "              </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "h1"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "              <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "h2"
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: " className"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"text-center text-2xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "                <"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "span"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "{"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"subtitle"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "}"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "</"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "span"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "              </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "h2"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "            </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "          </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "        </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "      </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    </"
            }), jsx(_components.span, {
              style: {
                color: "#8DDB8C"
              },
              children: "main"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  );"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["Since we set the default namespace to common, ", jsx(_components.code, {
        children: "const { t } = useTranslation()"
      }), " is the same as ", jsx(_components.code, {
        children: "const { t } = useTranslation('common')"
      }), `. We then use \`t('title')\`\` to get the translation with the key 'title' and render it. Now if you open http://localhost:3000 you should see "Hello, world!" and "Testing translations!", but if you try http://localhost:3000/?lng=es you should see "¡Hola Mundo!" and "¡Probando traducciones!".`]
    }), "\n", jsxs(_components.p, {
      children: ["You might notice that when you type ", jsx(_components.code, {
        children: "t('"
      }), " you don't get any suggestions as to which keys are valid, and if you put an invalid key the build still succeeds (although the client will error!). We'll fix this in the bonus section later!"]
    }), "\n", jsx(_components.h2, {
      children: "Using multiple namespaces"
    }), "\n", jsxs(_components.p, {
      children: ["You can use different namespaces (translation files) by specifying them in the ", jsx(_components.code, {
        children: "useTranslation()"
      }), " hook:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "const"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " useTranslation"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"first-feature"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "); "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Just one namespace"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "const"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " useTranslation"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "(["
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"common"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ", "
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '"first-feature"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "]); "
            }), jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// Multiple namespaces"
            })]
          })]
        })
      })
    }), "\n", jsx(_components.p, {
      children: "For example, in the about.tsx file, change the content to this code:"
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { useTranslation } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: " 'react-i18next'"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "export"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " default"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " function"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " AboutRoute"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "() "
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "{"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "	const"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " { "
            }), jsx(_components.span, {
              style: {
                color: "#6CB6FF"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " } "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "="
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: " useTranslation"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'first-feature'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "	return"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " ("
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "		<"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "			<"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "h1"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">About page"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "</"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "h1"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "			<"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "p"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ">{"
            }), jsx(_components.span, {
              style: {
                color: "#DCBDFB"
              },
              children: "t"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "("
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: "'test'"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ")}"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "</"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "p"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ">"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "		</"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "div"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ">"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "	)"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", jsxs(_components.p, {
      children: ["This will only use the ", jsx(_components.code, {
        children: "first-feature"
      }), " namespace for this route."]
    }), "\n", jsxs(_components.p, {
      children: ["You aren't restricted to only doing this at the route-level either - The ", jsx(_components.code, {
        children: "useSuspense: true"
      }), ` option we set earlier allows us to do this in any component we like, no matter how deeply nested it is. This allows us to do the fetching at the "component level", instead of "route level" fetching. This isn't usually how data fetching (e.g. for calling APIs) is done in Remix, but for translations component-level fetching makes more sense (since a component will always need the same translations, and may be used in several routes).`]
    }), "\n", jsxs(_components.p, {
      children: ["We now only are fetching the ", jsx(_components.code, {
        children: "first-feature.json"
      }), " file when the route needs it, and other routes won't fetch this file."]
    }), "\n", jsx(_components.h1, {
      children: "Summary"
    }), "\n", jsx(_components.p, {
      children: "Use the following steps to add lazy-loaded translations to your Remix app:"
    }), "\n", jsxs(_components.ol, {
      children: ["\n", jsxs(_components.li, {
        children: ["Install ", jsx(_components.code, {
          children: "remix-i18next"
        }), " and the other ", jsx(_components.code, {
          children: "i18next"
        }), " dependencies to your app"]
      }), "\n", jsx(_components.li, {
        children: "Create the translation files, split into small namespaces"
      }), "\n", jsxs(_components.li, {
        children: ["Add an ", jsx(_components.code, {
          children: "i18n.ts"
        }), " configuration file"]
      }), "\n", jsxs(_components.li, {
        children: ["Add the ", jsx(_components.code, {
          children: "i18next.server.ts"
        }), " server-side configuration"]
      }), "\n", jsxs(_components.li, {
        children: ["Add the ", jsx(_components.code, {
          children: "entry.client.ts"
        }), " client-side configuration"]
      }), "\n", jsxs(_components.li, {
        children: ["Add the ", jsx(_components.code, {
          children: "i18next.client.ts"
        }), " client-side configuration"]
      }), "\n", jsxs(_components.li, {
        children: ["Add the ", jsx(_components.code, {
          children: "entry.server.tsx"
        }), " server-side configuration"]
      }), "\n", jsx(_components.li, {
        children: "Add the locale to the root loader"
      }), "\n", jsxs(_components.li, {
        children: ["Use the ", jsx(_components.code, {
          children: "useTranslation()"
        }), " hook in your components and routes."]
      }), "\n"]
    }), "\n", jsx(_components.p, {
      children: "You can now add as many translations and namespaces as you want, and each page will only load the ones that it needs to render, ensuring that your page load time will be as low as possible."
    }), "\n", jsx(_components.h2, {
      children: "Bonus - Add type-checking for keys and namespaces"
    }), "\n", jsx(_components.p, {
      children: "We can add full type-safety to this system, which gives us some key benefits:"
    }), "\n", jsxs(_components.ul, {
      children: ["\n", jsxs(_components.li, {
        children: [jsx(_components.strong, {
          children: "Compile-time type checking of namespaces and keys"
        }), " - typos or missing namespaces / keys will be found easily"]
      }), "\n", jsxs(_components.li, {
        children: [jsx(_components.strong, {
          children: "Autocomplete"
        }), " - Your editor will suggest valid namespaces/keys as you type them, which is very helpful when you have hundreds of translations"]
      }), "\n"]
    }), "\n", jsxs(_components.p, {
      children: ["We do this by extending the i18next ", jsx(_components.code, {
        children: "CustomTypeOptions"
      }), " interface, as described in the i18next documentation. Add the following to the top of the ", jsx(_components.code, {
        children: "i18n.ts"
      }), " file:"]
    }), "\n", jsx(_components.figure, {
      "data-rehype-pretty-code-figure": "",
      children: jsx(_components.pre, {
        style: {
          backgroundColor: "#22272e",
          color: "#adbac7"
        },
        tabIndex: "0",
        "data-language": "ts",
        "data-theme": "github-dark-dimmed",
        children: jsxs(_components.code, {
          "data-language": "ts",
          "data-theme": "github-dark-dimmed",
          style: {
            display: "grid"
          },
          children: [jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " type"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " common "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "#public/locales/en/common.json"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "import"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " type"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " firstFeature "
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "from"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "#public/locales/en/first-feature.json"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "declare"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " module"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "i18next"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: "  interface"
            }), jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: " CustomTypeOptions"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "    defaultNS"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: ' "ns1"'
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: ";"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "    resources"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " {"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#F69D50"
              },
              children: "      common"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " typeof"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " common;"
            })]
          }), "\n", jsxs(_components.span, {
            "data-line": "",
            children: [jsx(_components.span, {
              style: {
                color: "#96D0FF"
              },
              children: '      "first-feature"'
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: ":"
            }), jsx(_components.span, {
              style: {
                color: "#F47067"
              },
              children: " typeof"
            }), jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: " firstFeature;"
            })]
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "    };"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "  }"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#ADBAC7"
              },
              children: "}"
            })
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: " "
          }), "\n", jsx(_components.span, {
            "data-line": "",
            children: jsx(_components.span, {
              style: {
                color: "#768390"
              },
              children: "// ... The previous content goes here"
            })
          })]
        })
      })
    }), "\n", jsx(_components.p, {
      children: "Now you can go back to the about page and experiment with the auto-complete this gives you for the namespaces and translation keys, as well as the compile-time errors you will get if you try to use an invalid namespace or translation key:"
    }), "\n", jsxs(_components.p, {
      children: [jsx(_components.img, {
        src: "/images/remix-translations-namespace-safety.png",
        alt: "Folder structure"
      }), "\n", jsx(_components.img, {
        src: "/images/remix-translations-key-safety.png",
        alt: "Folder structure"
      })]
    }), "\n", jsx(_components.p, {
      children: "I hope this was useful in helping you configure Remix to lazily load translation files!"
    })]
  });
}
function MDXContent(props = {}) {
  const { wrapper: MDXLayout } = {
    ...useMDXComponents(),
    ...props.components
  };
  return MDXLayout ? jsx(MDXLayout, {
    ...props,
    children: jsx(_createMdxContent, {
      ...props
    })
  }) : _createMdxContent(props);
}
function LazyLoadingRemixTranslations() {
  return /* @__PURE__ */ jsx(MDXContent, {});
}
const route10 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: LazyLoadingRemixTranslations
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-sUY7Bx32.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/components-CKqf7wAl.js", "/assets/es-GV1bUEmJ.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": true, "module": "/assets/root-CPOt2-jr.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/components-CKqf7wAl.js", "/assets/es-GV1bUEmJ.js", "/assets/misc-CkqJWgSA.js", "/assets/errorBoundary-BIjGiQzX.js", "/assets/chevron-left-BLu6zsJ4.js", "/assets/button-DWhM1FSM.js", "/assets/motion-DI98zaNZ.js", "/assets/index-2WVCztv_.js"], "css": [] }, "routes/privacy-policy": { "id": "routes/privacy-policy", "parentId": "root", "path": "privacy-policy", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/privacy-policy-KYO4Y7F_.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/misc-CkqJWgSA.js"], "css": [] }, "routes/projects_": { "id": "routes/projects_", "parentId": "root", "path": "projects", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/projects_-DSGtwgBj.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/misc-CkqJWgSA.js", "/assets/button-DWhM1FSM.js", "/assets/technologyDisplay-PJrJUvCB.js", "/assets/index-2WVCztv_.js", "/assets/motion-DI98zaNZ.js"], "css": [] }, "routes/skills": { "id": "routes/skills", "parentId": "root", "path": "skills", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/skills-CwTD19IV.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/technologyDisplay-PJrJUvCB.js", "/assets/motion-DI98zaNZ.js"], "css": [] }, "routes/about": { "id": "routes/about", "parentId": "root", "path": "about", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/about-AyH1tAgw.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/datetime-6F5bpGK2.js", "/assets/motion-DI98zaNZ.js"], "css": [] }, "routes/blog_": { "id": "routes/blog_", "parentId": "root", "path": "blog", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/blog_-CZAeC8p8.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/misc-CkqJWgSA.js", "/assets/datetime-6F5bpGK2.js", "/assets/format-C08Qddr4.js", "/assets/components-CKqf7wAl.js"], "css": [] }, "routes/index": { "id": "routes/index", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/index-DkFg8F0t.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/motion-DI98zaNZ.js", "/assets/components-CKqf7wAl.js"], "css": [] }, "routes/$": { "id": "routes/$", "parentId": "root", "path": "*", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": true, "module": "/assets/_-BQu53juj.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/misc-CkqJWgSA.js", "/assets/components-CKqf7wAl.js", "/assets/errorBoundary-BIjGiQzX.js", "/assets/chevron-left-BLu6zsJ4.js"], "css": [] }, "routes/blog+/_layout": { "id": "routes/blog+/_layout", "parentId": "root", "path": "blog", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/_layout-VqIJAXZy.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/misc-CkqJWgSA.js", "/assets/format-C08Qddr4.js", "/assets/components-CKqf7wAl.js", "/assets/chevron-left-BLu6zsJ4.js"], "css": [] }, "routes/blog+/full-stack-testing": { "id": "routes/blog+/full-stack-testing", "parentId": "routes/blog+/_layout", "path": "full-stack-testing", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/full-stack-testing-BSRVwn3q.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/index-2WVCztv_.js"], "css": [] }, "routes/blog+/lazy-loading-remix-translations": { "id": "routes/blog+/lazy-loading-remix-translations", "parentId": "routes/blog+/_layout", "path": "lazy-loading-remix-translations", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/lazy-loading-remix-translations-CNpGRSQl.js", "imports": ["/assets/jsx-runtime-3WVvLOaR.js", "/assets/index-2WVCztv_.js"], "css": [] } }, "url": "/assets/manifest-5f42ab19.js", "version": "5f42ab19" };
const mode = "production";
const assetsBuildDirectory = "build/client";
const basename = "/";
const future = { "v3_fetcherPersist": false, "v3_relativeSplatPath": false, "v3_throwAbortReason": false, "unstable_singleFetch": false };
const isSpaMode = false;
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/privacy-policy": {
    id: "routes/privacy-policy",
    parentId: "root",
    path: "privacy-policy",
    index: void 0,
    caseSensitive: void 0,
    module: route1
  },
  "routes/projects_": {
    id: "routes/projects_",
    parentId: "root",
    path: "projects",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/skills": {
    id: "routes/skills",
    parentId: "root",
    path: "skills",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/about": {
    id: "routes/about",
    parentId: "root",
    path: "about",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/blog_": {
    id: "routes/blog_",
    parentId: "root",
    path: "blog",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  },
  "routes/index": {
    id: "routes/index",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route6
  },
  "routes/$": {
    id: "routes/$",
    parentId: "root",
    path: "*",
    index: void 0,
    caseSensitive: void 0,
    module: route7
  },
  "routes/blog+/_layout": {
    id: "routes/blog+/_layout",
    parentId: "root",
    path: "blog",
    index: void 0,
    caseSensitive: void 0,
    module: route8
  },
  "routes/blog+/full-stack-testing": {
    id: "routes/blog+/full-stack-testing",
    parentId: "routes/blog+/_layout",
    path: "full-stack-testing",
    index: void 0,
    caseSensitive: void 0,
    module: route9
  },
  "routes/blog+/lazy-loading-remix-translations": {
    id: "routes/blog+/lazy-loading-remix-translations",
    parentId: "routes/blog+/_layout",
    path: "lazy-loading-remix-translations",
    index: void 0,
    caseSensitive: void 0,
    module: route10
  }
};
export {
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  mode,
  publicPath,
  routes
};
