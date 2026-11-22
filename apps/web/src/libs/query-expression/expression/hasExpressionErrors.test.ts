import { describe, expect, it } from "vite-plus/test";

import { hasExpressionErrors } from "./hasExpressionErrors";
import { parseExpression } from "./parseExpression";
import { testFields } from "./testFields.fixture";

describe("hasExpressionErrors", () => {
  it.each([
    { text: 'message:"timeout" level:error,warning', expected: false },
    { text: "level: message:", expected: false },
    { text: "timeout", expected: true },
    { text: "level:error,nope", expected: true },
    { text: "message:a message:b", expected: true },
  ])("should return $expected for $text", ({ text, expected }) => {
    expect(hasExpressionErrors(parseExpression({ text, fields: testFields }))).toBe(expected);
  });
});
