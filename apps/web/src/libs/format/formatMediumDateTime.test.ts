import { describe, expect, it } from "bun:test";

import { formatMediumDateTime, type FormatMediumDateTimeParams } from "./formatMediumDateTime";

const value = Date.UTC(2026, 10, 20, 20, 5, 9);

describe("formatMediumDateTime", () => {
  it.each<{ expected: string; name: string; params: FormatMediumDateTimeParams }>([
    {
      name: "show the day and a 24-hour time with seconds",
      params: { value, locale: "en", timeZone: "UTC" },
      expected: "Nov 20, 20:05:09",
    },
    {
      name: "leave seconds out on request",
      params: { value, locale: "en", timeZone: "UTC", seconds: false },
      expected: "Nov 20, 20:05",
    },
    {
      name: "use the requested hour cycle",
      params: { value, locale: "en", timeZone: "UTC", hourCycle: "h12" },
      expected: "Nov 20, 08:05:09 PM",
    },
  ])("should $name", ({ params, expected }) => {
    expect(formatMediumDateTime(params)).toBe(expected);
  });
});
