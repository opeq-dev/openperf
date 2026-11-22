import { describe, expect, it } from "vite-plus/test";

import { createReadStub } from "../../libs/testing";
import { readDependencySeries } from "./read-dependency-series";

describe("readDependencySeries", () => {
  it("should leave the average and p95 empty for a bucket without calls", async () => {
    const series = await readDependencySeries({
      read: createReadStub(() => [
        { timestamp: "2026-09-13 00:00:00", total: 3, avg_ms: 12, p95_ms: 30, failed: 0 },
        { timestamp: "2026-09-13 01:00:00", total: 0, avg_ms: 0, p95_ms: 0, failed: 0 },
      ]).read,
      where: { sql: "1", parameters: {} },
      bucketSeconds: 3600,
    });

    expect(series.buckets.map((bucket) => [bucket.avg, bucket.p95])).toEqual([
      [12, 30],
      [null, null],
    ]);
  });
});
