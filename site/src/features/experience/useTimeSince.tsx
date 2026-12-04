import { DateTime, type Duration } from "luxon";
import { useEffect, useState } from "react";

import { m } from "@/paraglide/messages.js";

/** Ticks every second: how long ago `date` was, e.g. "0 yrs, 10 mths, 2 days, 18 hrs, 39 mins, 4 secs". */
export const useTimeSince = (date: Date) => {
  const [timeSince, setTimeSince] = useState(() => getTimeSince(date));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSince(getTimeSince(date));
    }, 1000);

    return () => clearInterval(interval);
  }, [date]);

  return timeSince;
};

/**
 * Formats a duration with the site's own short labels (messages/*.json). Luxon's `toHuman` uses the
 * runtime's Intl data, which differs between the Worker ("18 hr") and browsers ("18 hrs"), so the
 * server's text wouldn't match the browser's.
 */
export function formatShortDuration(duration: Duration): string {
  const values = duration.toObject();
  return units.map(([unit, label]) => label({ count: Math.floor(values[unit] ?? 0) })).join(", ");
}

const units = [
  ["years", m.duration_short_years],
  ["months", m.duration_short_months],
  ["days", m.duration_short_days],
  ["hours", m.duration_short_hours],
  ["minutes", m.duration_short_minutes],
  ["seconds", m.duration_short_seconds],
] as const;

function getTimeSince(date: Date): string {
  const nowSeconds = Math.floor(DateTime.now().toSeconds());
  const duration = DateTime.fromSeconds(nowSeconds).diff(
    DateTime.fromJSDate(date),
    units.map(([unit]) => unit),
  );
  return formatShortDuration(duration);
}
