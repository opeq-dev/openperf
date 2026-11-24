import { describe, expect, it } from "bun:test";

import { formatAxisTime } from "./formatAxisTime";

const value = Date.parse("2026-11-24T14:05:00.000Z");

describe("formatAxisTime", () => {
  it.each([
    { spanMs: 3_600_000, hourCycle: undefined, expected: "14:05" },
    { spanMs: 86_400_000, hourCycle: "h12", expected: "02:05 PM" },
    { spanMs: 7 * 86_400_000, hourCycle: undefined, expected: "Tue" },
    { spanMs: 30 * 86_400_000, hourCycle: undefined, expected: "Nov 24" },
  ] as const)("should show $expected on an axis spanning $spanMs ms", ({ expected, ...params }) => {
    expect(formatAxisTime({ ...params, locale: "en", timeZone: "UTC", value })).toBe(expected);
  });
});
