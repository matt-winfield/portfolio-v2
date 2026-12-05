import { DateTime, type DurationObjectUnits } from "luxon";
import { useMemo } from "react";

import { m } from "@/paraglide/messages.js";

import { useTimeSince } from "./useTimeSince";

interface DateDisplayProps {
  /** ISO date */
  startDate: string;
  /** ISO date; omitted for a current role */
  endDate?: string;
}

export const ExperienceDateDisplay = (props: DateDisplayProps) => {
  // Parsed once per value, so useTimeSince's interval isn't reset on every render
  const startDate = useMemo(() => new Date(props.startDate), [props.startDate]);
  const endDate = useMemo(
    () => (props.endDate ? new Date(props.endDate) : undefined),
    [props.endDate],
  );
  const timeSinceStart = useTimeSince(startDate);

  if (endDate) {
    // Years and durations in UTC, where the dates are kept, so they're the same everywhere
    const duration = DateTime.fromJSDate(endDate, { zone: "utc" }).diff(
      DateTime.fromJSDate(startDate, { zone: "utc" }),
      ["years", "months", "weeks"],
    );

    const biggestUnit =
      (Object.keys(duration.toObject()).find(
        (key) => (duration.toObject()[key as keyof DurationObjectUnits] ?? 0) > 0,
      ) as keyof DurationObjectUnits) ?? ("months" as const);

    const formattedDuration = formatDuration(
      biggestUnit,
      Math.round(duration.shiftTo(biggestUnit).get(biggestUnit)),
    );

    if (startDate.getUTCFullYear() === endDate.getUTCFullYear()) {
      return (
        <>
          {startDate.getUTCFullYear()} ({formattedDuration})
        </>
      );
    }

    return (
      <>
        {startDate.getUTCFullYear()} - {endDate.getUTCFullYear()} ({formattedDuration})
      </>
    );
  }

  return (
    <>
      {startDate.getUTCFullYear()} - {m.experience_now()} (
      {/* It ticks every second, so the server's time is a little behind by the time it hydrates */}
      <span suppressHydrationWarning>{timeSinceStart}</span>)
    </>
  );
};

/** A role's length in its biggest whole unit, e.g. "2 years" (messages/*.json, not Luxon's Intl) */
function formatDuration(unit: keyof DurationObjectUnits, count: number): string {
  switch (unit) {
    case "years":
      return m.duration_years({ count });
    case "weeks":
      return m.duration_weeks({ count });
    default:
      return m.duration_months({ count });
  }
}
