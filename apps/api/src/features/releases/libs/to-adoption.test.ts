import { sum } from "radashi";
import { describe, expect, it } from "vite-plus/test";

import { toAdoption } from "./to-adoption";

const getHourMs = (offset: number) => Date.parse("2026-09-27T10:00:00.000Z") + offset * 3_600_000;

describe("toAdoption", () => {
  it("should group the first 48 hours into 4-hour buckets", () => {
    const adoption = toAdoption([
      { hourMs: getHourMs(0), transactions: 5 },
      { hourMs: getHourMs(3), transactions: 2 },
      { hourMs: getHourMs(4), transactions: 7 },
    ]);
    expect(adoption.slice(0, 3)).toEqual([7, 7, 0]);
    expect(adoption).toHaveLength(12);
  });

  it("should sum projects that shipped in the same bucket", () => {
    expect(
      toAdoption([
        { hourMs: getHourMs(1), transactions: 2 },
        { hourMs: getHourMs(1), transactions: 3 },
      ])[0],
    ).toBe(5);
  });

  it("should drop traffic past the adoption window", () => {
    expect(
      sum(
        toAdoption([
          { hourMs: getHourMs(0), transactions: 1 },
          { hourMs: getHourMs(60), transactions: 9 },
        ]),
      ),
    ).toBe(1);
  });

  it("should be empty without traffic", () => {
    expect(toAdoption([])).toEqual([]);
  });
});
