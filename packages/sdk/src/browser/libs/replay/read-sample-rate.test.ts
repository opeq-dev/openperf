import { describe, expect, it } from "bun:test";

import { readSampleRate } from "./read-sample-rate";

describe("readSampleRate", () => {
  it.each([-0.1, 1.5, Number.NaN])("should reject %p as outside 0 to 1", (value) => {
    expect(() => readSampleRate({ name: "replaysSessionSampleRate", value })).toThrow(
      new RangeError("Invalid OpenPerf replaysSessionSampleRate: expected a number from 0 to 1"),
    );
  });
});
