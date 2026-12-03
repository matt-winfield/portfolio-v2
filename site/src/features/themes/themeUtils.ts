export const THEME_COOKIE_NAME = "theme";
export const DEFAULT_THEME = "dark";
export const VALID_THEMES = ["light", "dark"] as const;
export type Theme = (typeof VALID_THEMES)[number];

/** The theme in a cookie value, or the default. */
export function parseTheme(value: string | undefined): Theme {
  const theme = value?.toLowerCase();
  return VALID_THEMES.find((valid) => valid === theme) ?? DEFAULT_THEME;
}

/** A `document.cookie` assignment that remembers the theme. */
export function themeCookie(theme: Theme): string {
  return `${THEME_COOKIE_NAME}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
