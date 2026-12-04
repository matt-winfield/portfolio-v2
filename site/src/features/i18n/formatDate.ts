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

/**
 * A date as "14 Jun 2024" (English) or "14 jun 2024" (Spanish): its day in UTC, where the CMS and
 * the built-in content keep dates (midnight UTC). Not the runtime's time zone, which would show the
 * day before west of UTC, and differ between the Worker (UTC) and the browser.
 */
export function formatDate(date: string | Date, locale: Locale = getLocale()): string {
  const utc = new Date(date);
  // The same calendar day, at local midnight, which is what date-fns formats
  const day = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
  return format(day, "d MMM yyyy", { locale: dateFnsLocales[locale] });
}
