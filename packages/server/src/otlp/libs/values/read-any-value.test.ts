import { describe, expect, it } from "bun:test";

import { readAnyValue } from "./read-any-value";

describe("readAnyValue", () => {
  it.each([
    { name: "bytes", value: { bytesValue: "AQI=" }, expected: "AQI=" },
    { name: "no variant", value: {}, expected: undefined },
    {
      name: "only null variants",
      value: { stringValue: null, intValue: null },
      expected: undefined,
    },
  ])("should read $name", ({ value, expected }) => {
    expect(readAnyValue(value)).toBe(expected);
  });
});
