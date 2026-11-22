import { describe, expect, it } from "vite-plus/test";

import { isInTimeWindow } from "./is-in-time-window";

const now = 1_794_000_000_000_000_000n;

const SEVEN_DAYS = 7n * 86_400n * 1_000_000_000n;

const TEN_MINUTES = 600n * 1_000_000_000n;

describe("isInTimeWindow", () => {
  it.each([
    ["the current moment", now],
    ["exactly seven days back", now - SEVEN_DAYS],
    ["exactly ten minutes ahead", now + TEN_MINUTES],
  ])("should accept %s", (_, nanos) => {
    expect(isInTimeWindow(nanos, now)).toBe(true);
  });

  it.each([
    ["a nanosecond more than seven days back", now - SEVEN_DAYS - 1n],
    ["a nanosecond more than ten minutes ahead", now + TEN_MINUTES + 1n],
    ["the first nanosecond of 1970", 1n],
  ])("should refuse %s", (_, nanos) => {
    expect(isInTimeWindow(nanos, now)).toBe(false);
  });
});
