import { describe, expect, it } from "vite-plus/test";

import { formatDateTime, type FormatDateTimeParams } from "./formatDateTime";

const value = Date.UTC(2026, 9, 5, 20, 33, 58, 123);

describe("formatDateTime", () => {
  it.each<{ expected: string; name: string; params: FormatDateTimeParams }>([
    {
      name: "show the date and 24-hour time",
      params: { value, locale: "en", timeZone: "UTC" },
      expected: "2026-10-05 20:33:58",
    },
    {
      name: "keep western digits and the Gregorian year",
      params: { value, locale: "th-TH-u-nu-thai", timeZone: "UTC" },
      expected: "2026-10-05 20:33:58",
    },
    {
      name: "zero-pad single digits",
      params: { value: Date.UTC(2026, 0, 2, 3, 4, 5), locale: "en", timeZone: "UTC" },
      expected: "2026-01-02 03:04:05",
    },
    {
      name: "show requested milliseconds",
      params: { value, locale: "ru", timeZone: "UTC", fractionalSecondDigits: 3 },
      expected: "2026-10-05 20:33:58.123",
    },
    {
      name: "shift the clock to the time zone",
      params: { value, locale: "en", timeZone: "Asia/Tokyo" },
      expected: "2026-10-06 05:33:58",
    },
    {
      name: "show the day period for h12",
      params: { value, locale: "en", timeZone: "UTC", hourCycle: "h12" },
      expected: "2026-10-05 08:33:58 PM",
    },
    {
      name: "put milliseconds before the day period",
      params: { value, locale: "en", timeZone: "UTC", hourCycle: "h12", fractionalSecondDigits: 3 },
      expected: "2026-10-05 08:33:58.123 PM",
    },
  ])("should $name", ({ params, expected }) => {
    expect(formatDateTime(params)).toBe(expected);
  });
});
