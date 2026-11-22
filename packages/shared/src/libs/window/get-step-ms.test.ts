import { describe, expect, it } from "vite-plus/test";

import { getStepMs } from "./get-step-ms";

const HOUR_MS = 3_600_000;

describe("getStepMs", () => {
  it.each([
    { hours: 1, step: 30_000 },
    { hours: 24, step: 300_000 },
    { hours: 365 * 24, step: 6 * HOUR_MS },
  ])("should snap a window of $hours hours to a $step ms step", ({ hours, step }) => {
    expect(getStepMs(hours * HOUR_MS)).toBe(step);
  });
});
