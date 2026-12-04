import { formatDate } from "./formatDate";

// Local dates, so the day doesn't depend on the time zone the tests run in
describe("formatDate", () => {
  it("writes dates in English", () => {
    expect(formatDate(new Date(2024, 5, 14), "en")).toBe("14 Jun 2024");
    expect(formatDate(new Date(2025, 8, 3), "en")).toBe("3 Sep 2025");
  });

  it("writes dates in Spanish", () => {
    expect(formatDate(new Date(2024, 5, 14), "es")).toBe("14 jun 2024");
    expect(formatDate(new Date(2025, 7, 21), "es")).toBe("21 ago 2025");
  });
});
