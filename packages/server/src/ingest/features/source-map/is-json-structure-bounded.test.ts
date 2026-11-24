import { describe, expect, it } from "bun:test";

import { JSON_ELEMENT_LIMIT } from "./constants";
import { isJsonStructureBounded } from "./is-json-structure-bounded";

describe("isJsonStructureBounded", () => {
  it("should not count separators inside a string after an escaped quote", () => {
    expect(isJsonStructureBounded(`["\\"${",".repeat(JSON_ELEMENT_LIMIT + 1)}"]`)).toBe(true);
  });

  it("should reject a document with more elements than the limit", () => {
    expect(isJsonStructureBounded(`[${"0,".repeat(JSON_ELEMENT_LIMIT + 1)}0]`)).toBe(false);
  });
});
