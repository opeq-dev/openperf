import { describe, expect, it } from "vite-plus/test";

import { buildErrorKinds } from "./build-error-kinds";

describe("buildErrorKinds", () => {
  it("should build kinds that differ in their top frame", () => {
    const topFrames = buildErrorKinds().map((kind) => kind.stacktrace.split("\n")[1]);

    expect(new Set(topFrames).size).toBe(50);
  });

  it("should give every kind a header line and a stack of 21 frames", () => {
    expect(
      buildErrorKinds().every(
        (kind) =>
          kind.stacktrace.startsWith(`${kind.type}: ${kind.message}\n`) &&
          kind.stacktrace.split("\n    at ").length === 22,
      ),
    ).toBe(true);
  });
});
