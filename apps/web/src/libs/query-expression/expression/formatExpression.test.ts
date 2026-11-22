import { describe, expect, it } from "vite-plus/test";

import { formatExpression } from "./formatExpression";
import { normalizeExpression } from "./normalizeExpression";
import { testFields } from "./testFields.fixture";

describe("formatExpression", () => {
  it("should write filters in field order", () => {
    expect(
      formatExpression({
        fields: testFields,
        values: { message: "checkout", level: ["warning", "error"], projectIds: ["p2"] },
      }),
    ).toBe("message:checkout projectIds:p2 level:error,warning");
  });

  it("should quote values that would not parse back", () => {
    expect(
      formatExpression({
        fields: testFields,
        values: { message: "slow checkout", release: ["1.0 beta"] },
      }),
    ).toBe('message:"slow checkout" release:"1.0 beta"');
  });

  it("should keep unknown values as they are", () => {
    expect(formatExpression({ fields: testFields, values: { projectIds: ["gone"] } })).toBe(
      "projectIds:gone",
    );
  });
});

describe("normalizeExpression", () => {
  it.each([
    "level:warning,error message:timeout",
    'message:"slow checkout"   level:error release:"1.0 beta"',
    "level:error level:warning",
    'release:"a\\"b"',
  ])("should be stable after one round trip for %s", (text) => {
    const once = normalizeExpression({ fields: testFields, text });
    expect(normalizeExpression({ fields: testFields, text: once })).toBe(once);
  });

  it("should give the same text for reordered values", () => {
    expect(normalizeExpression({ fields: testFields, text: "level:warning,error" })).toBe(
      normalizeExpression({ fields: testFields, text: "level:error,warning" }),
    );
  });
});
