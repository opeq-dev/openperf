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
      name: "use the requested hour cycle",
      params: { value, locale: "en", timeZone: "UTC", hourCycle: "h12" as const },
      expected: "08:05:09.042 PM",
    },
  ])("should $name", ({ params, expected }) => {
    expect(formatClockTime(params)).toBe(expected);
  });

  it("should add the day on request", () => {
    const formatted = formatClockTime({ value, locale: "en", timeZone: "UTC", date: true });

    expect(formatted).toStartWith("Nov 20");
    expect(formatted).toEndWith("20:05:09.042");
  });
});
