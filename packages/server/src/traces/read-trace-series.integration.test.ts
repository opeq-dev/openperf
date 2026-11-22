import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createCache } from "../platform/cache";
import { ReadCache } from "../platform/clickhouse";
import { buildTestSpanRow, createTestClickhouse } from "../testing";
import { readTraceSeries } from "./read-trace-series";

const clickhouse = createTestClickhouse();
const projectId = `trace-series-${crypto.randomUUID()}`;
const midnight = Math.floor(Date.now() / 86_400_000) * 86_400_000 - 2 * 86_400_000;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};
const window = {
  from: new Date(midnight - 12 * 3_600_000).toISOString(),
  to: new Date(midnight + 12 * 3_600_000).toISOString(),
};

const at = (minutes: number) => new Date(midnight + minutes * 60_000).toISOString();

const readTotals = async (minDurationMs?: number) => {
  const series = await readTraceSeries({
    context,
    projectIds: [projectId],
    filter: { ...window, buckets: 4, minDurationMs },
  });

  return {
    ok: series.buckets.reduce((sum, bucket) => sum + bucket.ok, 0),
    failed: series.buckets.reduce((sum, bucket) => sum + bucket.failed, 0),
  };
};

beforeAll(async () => {
  const spans = [
    buildTestSpanRow({
      project_id: projectId,
      trace_id: "overnight",
      span_id: "root",
      start_time: at(-30),
      end_time: at(90),
      duration_ns: String(120 * 60_000_000_000),
    }),
    buildTestSpanRow({
      project_id: projectId,
      trace_id: "overnight",
      span_id: "query",
      parent_span_id: "root",
      is_root: false,
      is_transaction: false,
      op: "db.query",
      status: "error",
      start_time: at(60),
      end_time: at(61),
      duration_ns: String(60_000_000_000),
    }),
    buildTestSpanRow({
      project_id: projectId,
      trace_id: "short",
      span_id: "root",
      start_time: at(-180),
      end_time: at(-180),
    }),
  ];

  await clickhouse.insert({ table: "spans", columns: Object.keys(spans[0] ?? {}), values: spans });
});

afterAll(() => clickhouse.close());

describe("readTraceSeries", () => {
  it("should count a trace that crosses midnight once", async () => {
    expect(await readTotals()).toEqual({ ok: 1, failed: 1 });
  });

  it("should judge a trace that crosses midnight by its whole duration and spans", async () => {
    expect(await readTotals(3_600_000)).toEqual({ ok: 0, failed: 1 });
  });
});
