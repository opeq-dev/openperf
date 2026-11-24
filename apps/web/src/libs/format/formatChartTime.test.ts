import { describe, expect, it } from "bun:test";

import { formatChartTime } from "./formatChartTime";

const value = Date.UTC(2026, 10, 20, 20, 5, 9);

describe("formatChartTime", () => {
  it("should show the day and time in the requested time zone", () => {
    const formatted = formatChartTime({ value, locale: "en", timeZone: "UTC", hourCycle: "h23" });

    expect(formatted).toStartWith("Nov 20");
    expect(formatted).toEndWith("20:05");
  });

  it("should use the requested 12-hour cycle", () => {
    const formatted = formatChartTime({ value, locale: "en", timeZone: "UTC", hourCycle: "h12" });

    expect(formatted).toStartWith("Nov 20");
    expect(formatted).toMatch(/8:05\sPM$/u);
  });
});
