import { describe, expect, it } from "bun:test";

import { formatDate } from "./formatDate";

const value = Date.UTC(2026, 10, 20, 20, 5, 9);

describe("formatDate", () => {
  it("should format the calendar date in the requested time zone", () => {
    expect(formatDate({ value, locale: "en", timeZone: "UTC" })).toBe("Nov 20, 2026");
  });

  it("should shift the calendar date when the time zone crosses midnight", () => {
    expect(formatDate({ value, locale: "en", timeZone: "Asia/Tokyo" })).toBe("Nov 21, 2026");
  });
});
