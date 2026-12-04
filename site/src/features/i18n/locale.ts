import { baseLocale, isLocale, type Locale, overwriteGetLocale } from "@/paraglide/runtime.js";

/**
 * The site's languages (project.inlang/settings.json). Messages are in messages/<locale>.json and
 * compiled by Paraglide into src/paraglide: see README.md in this folder.
 */
export { baseLocale, getLocale, type Locale, locales, setLocale } from "@/paraglide/runtime.js";

/**
 * Each language's name in that language, for the language menu. A map rather than
 * Intl.DisplayNames, whose output differs between the Worker and browsers (so wouldn't hydrate).
 * Adding a locale to settings.json makes this a type error until it's named here.
 */
export const languageNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
};

/**
 * In the browser, uses the language the server rendered the page in (`<html lang>`), so hydration
 * always matches, even if the browser's languages differ from the Accept-Language it sent.
 * Paraglide's client strategies would otherwise decide again. Does nothing on the server, where
 * paraglideMiddleware (server.ts) sets the language per request.
 */
export function adoptServerRenderedLocale(): void {
  if (typeof document === "undefined") {
    return;
  }
  overwriteGetLocale(() => {
    const lang = document.documentElement.lang;
    return isLocale(lang) ? lang : baseLocale;
  });
}
