import { describe, expect, it } from "vite-plus/test";

import { getFailureRateTone } from "./getFailureRateTone";

describe("getFailureRateTone", () => {
  it.each([
    [0.05, "danger"],
    [0.01, "warning"],
    [0, "muted"],
  ])("should map a failure rate of %s to %s", (rate, tone) => {
    expect(getFailureRateTone(rate)).toBe(tone);
  });
});
