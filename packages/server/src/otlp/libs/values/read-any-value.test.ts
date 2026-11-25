import { describe, expect, it } from "bun:test";

import type { IAnyValue } from "../../wire";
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

  it("should stop descending past the maximum nesting depth", () => {
    let nested: IAnyValue = { stringValue: "leaf" };

    for (let depth = 0; depth < 40; depth += 1) {
      nested = { arrayValue: { values: [nested] } };
    }

    expect(() => readAnyValue(nested)).not.toThrow();
  });
});
