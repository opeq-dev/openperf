import { describe, expect, it } from "vite-plus/test";

import { readOptionalNumber } from "./read-optional-number";

describe("readOptionalNumber", () => {
  it.each([
    { cell: 2317.5, expected: 2317.5 },
    { cell: "3185", expected: 3185 },
    { cell: null, expected: null },
    { cell: undefined, expected: null },
    { cell: "", expected: null },
    { cell: "nan", expected: null },
    { cell: Number.NaN, expected: null },
  ])("should read $cell as $expected", ({ cell, expected }) => {
    expect(readOptionalNumber(cell)).toBe(expected);
  });
});
