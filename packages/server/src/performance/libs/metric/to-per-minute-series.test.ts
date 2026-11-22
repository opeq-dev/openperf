import { describe, expect, it } from "vite-plus/test";

import { toPerMinuteSeries } from "./to-per-minute-series";

describe("toPerMinuteSeries", () => {
  it("should divide a full bucket by its length in minutes", () => {
    expect(
      toPerMinuteSeries({
        bucketSeconds: 3600,
        buckets: [{ timestamp: "2026-11-10T00:00:00.000Z", total: 120 }],
        from: "2026-11-09T00:00:00.000Z",
        to: "2026-11-11T00:00:00.000Z",
      }),
    ).toEqual([{ timestamp: "2026-11-10T00:00:00.000Z", value: 2 }]);
  });

  it("should count only the part of a bucket inside the window", () => {
    expect(
      toPerMinuteSeries({
        bucketSeconds: 3600,
        buckets: [{ timestamp: "2026-11-10T00:00:00.000Z", total: 60 }],
        from: "2026-11-10T00:30:00.000Z",
        to: "2026-11-11T00:00:00.000Z",
      }),
    ).toEqual([{ timestamp: "2026-11-10T00:00:00.000Z", value: 2 }]);
  });

  it("should leave a bucket outside the window empty", () => {
    expect(
      toPerMinuteSeries({
        bucketSeconds: 3600,
        buckets: [{ timestamp: "2026-11-10T00:00:00.000Z", total: 60 }],
        from: "2026-11-10T01:00:00.000Z",
        to: "2026-11-11T00:00:00.000Z",
      }),
    ).toEqual([{ timestamp: "2026-11-10T00:00:00.000Z", value: null }]);
  });
});
