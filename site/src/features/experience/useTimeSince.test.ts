// @vitest-environment node
import { Duration } from "luxon";

import { baseLocale, overwriteGetLocale } from "@/paraglide/runtime.js";

import { formatShortDuration } from "./useTimeSince";

afterEach(() => {
  overwriteGetLocale(() => baseLocale);
});

describe("formatShortDuration", () => {
  it("lists every unit with fixed labels, singular for 1", () => {
    const duration = Duration.fromObject({
      years: 1,
      months: 10,
      days: 2,
      hours: 18,
      minutes: 1,
      seconds: 42,
    });
    expect(formatShortDuration(duration)).toBe("1 yr, 10 mths, 2 days, 18 hrs, 1 min, 42 secs");
  });

  it("uses the page's language", () => {
    overwriteGetLocale(() => "es");
    const duration = Duration.fromObject({ years: 1, months: 2, days: 1, hours: 3, seconds: 1 });
    expect(formatShortDuration(duration)).toBe("1 año, 2 meses, 1 día, 3 h, 0 min, 1 s");
  });

  it("shows missing units as 0 and drops fractions", () => {
    expect(formatShortDuration(Duration.fromObject({ days: 1, seconds: 2.9 }))).toBe(
      "0 yrs, 0 mths, 1 day, 0 hrs, 0 mins, 2 secs",
    );
  });
});
