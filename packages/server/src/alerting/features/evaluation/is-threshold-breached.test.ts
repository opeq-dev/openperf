import { describe, expect, it } from "vite-plus/test";

import { isThresholdBreached } from "./is-threshold-breached";

describe("isThresholdBreached", () => {
  it.each([
    { comparison: "above", value: 11, expected: true },
    { comparison: "above", value: 10, expected: false },
    { comparison: "above", value: 9, expected: false },
    { comparison: "below", value: 9, expected: true },
    { comparison: "below", value: 10, expected: false },
    { comparison: "below", value: 11, expected: false },
  ] as const)(
    "should return $expected when $value is $comparison a threshold of 10",
    ({ comparison, value, expected }) => {
      expect(isThresholdBreached({ comparison, value, threshold: 10 })).toBe(expected);
    },
  );
});
