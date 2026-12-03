import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

import { parseTheme, THEME_COOKIE_NAME } from "./themeUtils";

/** The visitor's theme from their cookie, so the server renders the right one (no flash). */
export const getTheme = createServerFn().handler(() => parseTheme(getCookie(THEME_COOKIE_NAME)));
