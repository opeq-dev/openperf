import { afterEach, describe, expect, it } from "vite-plus/test";

import { raiseStackTraceLimit } from "./raise-stack-trace-limit";

const initialLimit = Error.stackTraceLimit;

describe("raiseStackTraceLimit", () => {
  afterEach(() => {
    Error.stackTraceLimit = initialLimit;
  });

  it.each([
    [10, 50],
    [100, 100],
  ])("should turn a limit of %i frames into %i", (before, after) => {
    Error.stackTraceLimit = before;

    raiseStackTraceLimit();

    expect(Error.stackTraceLimit).toBe(after);
  });
});
