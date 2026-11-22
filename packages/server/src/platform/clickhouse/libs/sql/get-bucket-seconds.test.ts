import { describe, expect, it } from "vite-plus/test";

import { getBucketSeconds } from "./get-bucket-seconds";

describe("getBucketSeconds", () => {
  it.each([
    {
      name: "snap a day with 80 buckets to 15 minutes",
      from: "2026-09-13T00:00:00Z",
      to: "2026-09-14T00:00:00Z",
      buckets: 80,
      expected: 900,
    },
    {
      name: "snap 101 days with 100 buckets to a day",
      from: "2026-06-01T00:00:00Z",
      to: "2026-09-10T00:00:00Z",
      buckets: 100,
      expected: 86_400,
    },
    {
      name: "cap multi-year windows at a week",
      from: "2020-01-01T00:00:00Z",
      to: "2030-01-01T00:00:00Z",
      buckets: 100,
      expected: 604_800,
    },
    {
      name: "keep the minute as the narrowest bucket",
      from: "2026-09-13T00:00:00Z",
      to: "2026-09-13T00:05:00Z",
      buckets: 10,
      expected: 60,
    },
    {
      name: "fall back to a week for unparseable bounds",
      from: "not-a-date",
      to: "2026-09-13T00:00:00Z",
      buckets: 80,
      expected: 604_800,
    },
  ])("should $name", ({ from, to, buckets, expected }) => {
    expect(getBucketSeconds({ from, to, buckets })).toBe(expected);
  });
});
