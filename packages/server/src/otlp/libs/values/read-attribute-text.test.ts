import { describe, expect, it } from "bun:test";

import { readAttributeText } from "./read-attribute-text";

describe("readAttributeText", () => {
  it.each([
    { name: "bytes as base64", value: new Uint8Array([1, 2]), expected: "AQI=" },
    { name: "a list as JSON", value: ["a", 1], expected: '["a",1]' },
    { name: "nothing as empty text", value: null, expected: "" },
  ])("should write $name", ({ value, expected }) => {
    expect(readAttributeText(value)).toBe(expected);
  });
});
