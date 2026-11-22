import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readBackendSummary } from "./read-backend-summary";

interface ReadSummaryParams {
  series: Row[];
  summary: Row[];
}

const readSummary = ({ series, summary }: ReadSummaryParams) => {
  const scope = {
    read: createReadStub((sql) => (sql.includes("WITH grid") ? series : summary)).read,
    projectIds: ["p1"],
    from: "2026-09-13T00:00:00.000Z",
    to: "2026-09-13T01:30:00.000Z",
    bucketSeconds: 3600,
    windowMinutes: 90,
  };

  return readBackendSummary({ ...scope, previous: scope });
};

const busy = {
  summary: [{ total: 250, p50: 22, p75: 45, p95: 90, p99: 250, failure_rate: 0.016, users: 12 }],
  series: [
    {
      timestamp: "2026-09-13T00:00:00.000Z",
      total: 100,
      failures: 1,
      satisfied: 90,
      tolerating: 6,
      p95: 100,
    },
    {
      timestamp: "2026-09-13T01:00:00.000Z",
      total: 150,
      failures: 3,
      satisfied: 120,
      tolerating: 20,
      p95: 80,
    },
  ],
};

describe("readBackendSummary", () => {
  it("should score apdex from the totals of every bucket", async () => {
    const summary = await readSummary(busy);

    expect(summary.apdex.value).toBe((210 + 26 / 2) / 250);
    expect(summary.apdex.buckets.map((bucket) => bucket.value)).toEqual([0.93, 130 / 150]);
  });

  it("should report the failure rate of each bucket", async () => {
    const summary = await readSummary(busy);

    expect(summary.failures.buckets.map((bucket) => bucket.value)).toEqual([0.01, 0.02]);
  });

  it("should count requests per minute over the part of a bucket the range covers", async () => {
    const summary = await readSummary(busy);

    expect(summary.throughput.buckets.map((bucket) => bucket.value)).toEqual([100 / 60, 5]);
    expect(summary.throughput.value).toBe(250 / 90);
  });

  it("should leave every metric empty when no transaction was recorded", async () => {
    const summary = await readSummary({ summary: [], series: [] });

    expect(Object.values(summary).map((metric) => [metric.value, metric.health])).toEqual([
      [null, null],
      [null, null],
      [null, null],
      [null, null],
    ]);
  });

  it("should leave a bucket without transactions empty", async () => {
    const summary = await readSummary({
      ...busy,
      series: [{ timestamp: "2026-09-13T00:00:00.000Z", total: 0, failures: 0, p95: 0 }],
    });

    expect([
      summary.latency.buckets[0]?.value,
      summary.failures.buckets[0]?.value,
      summary.apdex.buckets[0]?.value,
    ]).toEqual([null, null, null]);
  });
});
