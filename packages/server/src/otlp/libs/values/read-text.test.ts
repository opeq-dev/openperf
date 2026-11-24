import { describe, expect, it } from "bun:test";

import { readText } from "./read-text";

describe("readText", () => {
  it.each([undefined, null])("should read %p as empty text", (value) => {
    expect(readText(value)).toBe("");
  });

  it("should reject a value that is not text", () => {
    expect(() => readText(1)).toThrow("Malformed OTLP payload");
  });
});
