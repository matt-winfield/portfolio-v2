import { formatDate } from "./formatDate";

// Dates are kept at midnight UTC (the CMS and the built-in content), and show that day in any time
// zone: run with TZ set to check (e.g. TZ=America/Los_Angeles, a day behind at midnight UTC)
describe("formatDate", () => {
  it("writes dates in English", () => {
    expect(formatDate("2024-06-14T00:00:00.000Z", "en")).toBe("14 Jun 2024");
    expect(formatDate(new Date("2025-09-03T00:00:00.000Z"), "en")).toBe("3 Sep 2025");
  });

  it("writes dates in Spanish", () => {
    expect(formatDate("2024-06-14T00:00:00.000Z", "es")).toBe("14 jun 2024");
    expect(formatDate("2025-08-21T00:00:00.000Z", "es")).toBe("21 ago 2025");
  });

  it("writes the day in UTC", () => {
    expect(formatDate("2024-06-14T23:30:00.000Z", "en")).toBe("14 Jun 2024");
  });
});
