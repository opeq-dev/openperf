import { describe, expect, it } from "bun:test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { getReleaseKey } from "./get-release-key";
import { readReleaseMetrics } from "./read-release-metrics";

const current = { projectId: "web", version: "2.0.0" };
const previous = { projectId: "web", version: "1.0.0" };

describe("readReleaseMetrics", () => {
  it("should skip the queries without releases", async () => {
    const { context, reads } = createTestTelemetryContext(() => []);

    expect(await readReleaseMetrics({ context, refs: [] })).toEqual(new Map());
    expect(reads).toEqual([]);
  });

  it("should pair the error and transaction rollups of each release", async () => {
    const { context, reads } = createTestTelemetryContext(({ sql }) =>
      sql.includes("release_errors_hourly")
        ? [{ project_id: "web", version: "2.0.0", errors: "7", issues: "2" }]
        : [{ project_id: "web", version: "1.0.0", transactions: "120", failed: "3" }],
    );

    const metrics = await readReleaseMetrics({
      context,
      refs: [current, previous],
      environment: ["production"],
    });

    expect(metrics.get(getReleaseKey(current))).toMatchObject({
      errors: 7,
      issues: 2,
      transactions: 0,
    });
    expect(metrics.get(getReleaseKey(previous))).toMatchObject({
      errors: 0,
      transactions: 120,
      failed: 3,
    });
    expect(reads.map((read) => read.parameters?.environment)).toEqual([
      ["production"],
      ["production"],
    ]);
  });
});
