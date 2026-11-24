import { describe, expect, it } from "bun:test";

import { formatClockTime } from "./formatClockTime";

const value = "2026-11-20T20:05:09.042Z";

describe("formatClockTime", () => {
  it.each([
    {
      name: "show a 24-hour time with milliseconds",
      params: { value, locale: "en", timeZone: "UTC" },
      expected: "20:05:09.042",
    },
    {
      name: "add the day on request",
      params: { value, locale: "en", timeZone: "UTC", date: true },
      expected: "Nov 20 at 20:05:09.042",
    },
    {
      name: "use the requested hour cycle",
      params: { value, locale: "en", timeZone: "UTC", hourCycle: "h12" as const },
      expected: "08:05:09.042 PM",
    },
  ])("should $name", ({ params, expected }) => {
    expect(formatClockTime(params)).toBe(expected);
  });
});
