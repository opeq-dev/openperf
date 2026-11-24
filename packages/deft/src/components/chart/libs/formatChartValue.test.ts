import { describe, expect, it } from "bun:test";

import { formatChartValue } from "./formatChartValue";

describe("formatChartValue", () => {
  it.each([
    { value: 1.5, expected: "1.5 ms" },
    { value: 0, expected: "0 ms" },
    { value: null, expected: "—" },
    { value: undefined, expected: "—" },
  ])("should show $expected for $value", ({ value, expected }) => {
    expect(formatChartValue(value, (number) => `${number} ms`)).toBe(expected);
  });
});
