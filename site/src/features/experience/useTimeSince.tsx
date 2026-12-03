import { DateTime, type Duration } from "luxon";
import { useEffect, useState } from "react";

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
 * Formats a duration with fixed English labels. Luxon's `toHuman` uses the runtime's Intl data,
 * which differs between the Worker ("18 hr") and browsers ("18 hrs"), so the server's text
 * wouldn't match the browser's.
 */
export function formatShortDuration(duration: Duration): string {
  const values = duration.toObject();
  return units
    .map(([unit, singular, plural]) => {
      const value = Math.floor(values[unit] ?? 0);
      return `${value} ${value === 1 ? singular : plural}`;
    })
    .join(", ");
}

const units = [
  ["years", "yr", "yrs"],
  ["months", "mth", "mths"],
  ["days", "day", "days"],
  ["hours", "hr", "hrs"],
  ["minutes", "min", "mins"],
  ["seconds", "sec", "secs"],
] as const;

function getTimeSince(date: Date): string {
  const nowSeconds = Math.floor(DateTime.now().toSeconds());
  const duration = DateTime.fromSeconds(nowSeconds).diff(
    DateTime.fromJSDate(date),
    units.map(([unit]) => unit),
  );
  return formatShortDuration(duration);
}
