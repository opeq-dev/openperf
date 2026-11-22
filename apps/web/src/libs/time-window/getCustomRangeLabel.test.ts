import { describe, expect, it } from "vite-plus/test";

import { getCustomRangeLabel } from "./getCustomRangeLabel";

const now = new Date(2026, 8, 23, 12, 0);

const endOf = (day: Date) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999);

const label = (params: Omit<Parameters<typeof getCustomRangeLabel>[0], "now">) =>
  getCustomRangeLabel({ now, ...params }).replaceAll(/[   ]/gu, " ");

describe("getCustomRangeLabel", () => {
  it.each([
    {
      name: "show hours for a partial single day",
      from: new Date(2026, 8, 23, 14, 0),
      to: new Date(2026, 8, 23, 16, 30),
      expected: "Sep 23, 2:00 – 4:30 PM",
    },
    {
      name: "show only the date for a whole single day",
      from: new Date(2026, 8, 23),
      to: endOf(new Date(2026, 8, 23)),
      expected: "Sep 23",
    },
    {
      name: "show dates for whole days across a range",
      from: new Date(2026, 8, 20),
      to: endOf(new Date(2026, 8, 23)),
      expected: "Sep 20 – 23",
    },
    {
      name: "add the year outside the current one",
      from: new Date(2025, 11, 30),
      to: endOf(new Date(2026, 0, 2)),
      expected: "Dec 30, 2025 – Jan 2, 2026",
    },
  ])("should $name", ({ from, to, expected }) => {
    expect(label({ from, to, locale: "en" })).toBe(expected);
  });

  it("should show times when a multi-day range does not cover whole days", () => {
    expect(
      label({ from: new Date(2026, 8, 20, 9, 0), to: new Date(2026, 8, 23, 18, 0), locale: "en" }),
    ).toMatch(/^Sep 20(, | at )9:00 AM – Sep 23(, | at )6:00 PM$/u);
  });

  it("should show the 24-hour clock when the hour cycle is h23", () => {
    expect(
      label({
        from: new Date(2026, 8, 23, 14, 0),
        to: new Date(2026, 8, 23, 16, 30),
        locale: "en",
        hourCycle: "h23",
      }),
    ).toBe("Sep 23, 14:00 – 16:30");
  });

  it("should treat whole days in the given time zone as dates only", () => {
    expect(
      label({
        from: new Date(Date.UTC(2026, 8, 23)),
        to: new Date(Date.UTC(2026, 8, 23, 23, 59, 59, 999)),
        locale: "en",
        timeZone: "UTC",
      }),
    ).toBe("Sep 23");
  });
});
