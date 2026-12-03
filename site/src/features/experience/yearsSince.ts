import { DateTime } from "luxon";

/** Whole years since an ISO date (e.g. the start of my career). Computed in loaders, so server and browser agree. */
export function yearsSince(date: string, now: Date = new Date()): number {
  return Math.floor(DateTime.fromJSDate(now).diff(DateTime.fromISO(date), "years").years);
}
