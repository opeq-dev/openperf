import { describe, expect, it } from "bun:test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { readReleaseSeries } from "./read-release-series";

const window = { from: "2026-10-05T00:00:00.000Z", to: "2026-10-06T00:00:00.000Z" };

describe("readReleaseSeries", () => {
  it("should return no buckets without releases", async () => {
    const { context, reads } = createTestTelemetryContext(() => []);
    const series = await readReleaseSeries({ context, refs: [], buckets: 24, ...window });
    expect(series.buckets).toEqual([]);
    expect(reads).toEqual([]);
  });

  it("should never use buckets finer than an hour", async () => {
    const { context } = createTestTelemetryContext(() => []);
    const series = await readReleaseSeries({
      context,
      refs: [{ projectId: "web", version: "1.0.0" }],
      buckets: 1000,
      ...window,
    });
    expect(series.bucketSeconds).toBe(3600);
  });

  it("should count errors, transactions and failures in each bucket", async () => {
    const { context } = createTestTelemetryContext(() => [
      { timestamp: "2026-10-05T00:00:00.000000Z", errors: "4", transactions: "90", failed: "2" },
    ]);
    const series = await readReleaseSeries({
      context,
      refs: [{ projectId: "web", version: "1.0.0" }],
      buckets: 24,
      ...window,
    });
    expect(series.buckets).toEqual([
      { timestamp: "2026-10-05T00:00:00.000000Z", errors: 4, transactions: 90, failed: 2 },
    ]);
  });
});
