import { DateTime, type DurationObjectUnits } from "luxon";
import { useMemo } from "react";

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
    const duration = DateTime.fromJSDate(endDate).diff(DateTime.fromJSDate(startDate), [
      "years",
      "months",
      "weeks",
    ]);

    const biggestUnit =
      (Object.keys(duration.toObject()).find(
        (key) => (duration.toObject()[key as keyof DurationObjectUnits] ?? 0) > 0,
      ) as keyof DurationObjectUnits) ?? ("months" as const);

    const formattedDuration = duration.shiftTo(biggestUnit).toHuman({
      maximumFractionDigits: 0,
      unit: biggestUnit,
    });

    if (startDate.getFullYear() === endDate.getFullYear()) {
      return (
        <>
          {startDate.getFullYear()} ({formattedDuration})
        </>
      );
    }

    return (
      <>
        {startDate.getFullYear()} - {endDate.getFullYear()} ({formattedDuration})
      </>
    );
  }

  return (
    <>
      {startDate.getFullYear()} - now (
      {/* It ticks every second, so the server's time is a little behind by the time it hydrates */}
      <span suppressHydrationWarning>{timeSinceStart}</span>)
    </>
  );
};
