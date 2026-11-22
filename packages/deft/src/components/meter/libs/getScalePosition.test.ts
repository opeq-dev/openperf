import { describe, expect, it } from "vite-plus/test";

import { getScalePosition } from "./getScalePosition";

const limits = { good: 200, poor: 500 };

describe("getScalePosition", () => {
  it.each([
    { value: 0, expected: 0 },
    { value: 100, expected: 1 / 6 },
    { value: 200, expected: 1 / 3 },
    { value: 350, expected: 1 / 2 },
    { value: 500, expected: 2 / 3 },
    { value: 625, expected: 5 / 6 },
  ])("should place $value at $expected of the track", ({ expected, value }) => {
    expect(getScalePosition({ ...limits, value })).toBeCloseTo(expected);
  });

  it("should stop at the end of the track when the value is far past the poor limit", () => {
    expect(getScalePosition({ ...limits, value: 5000 })).toBe(1);
  });
});
