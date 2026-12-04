import { format, type Locale as DateFnsLocale } from "date-fns";
import { enGB } from "date-fns/locale/en-GB";
import { es } from "date-fns/locale/es";

import { getLocale, type Locale } from "./locale";

/**
 * date-fns's month names for each language. date-fns rather than Intl.DateTimeFormat: Intl's output
 * depends on the runtime's ICU data, which differs between the Worker and browsers ("Sep" or
 * "Sept"), so the server's text wouldn't always match the browser's.
 */
const dateFnsLocales: Record<Locale, DateFnsLocale> = { en: enGB, es };

/** A date as "14 Jun 2024" (English) or "14 jun 2024" (Spanish). */
export function formatDate(date: string | Date, locale: Locale = getLocale()): string {
  return format(date, "d MMM yyyy", { locale: dateFnsLocales[locale] });
}
