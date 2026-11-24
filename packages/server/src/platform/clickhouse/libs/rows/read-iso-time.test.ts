import { describe, expect, it } from "bun:test";

import { readIsoTime } from "./read-iso-time";

describe("readIsoTime", () => {
  it.each([null, 1_700_000_000_000])("should reject %p as a timestamp", (value) => {
    expect(() => readIsoTime(value)).toThrow(TypeError);
  });
});
