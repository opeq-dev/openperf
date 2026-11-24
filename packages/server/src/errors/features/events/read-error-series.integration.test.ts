import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import { buildTestErrorRow, createTestClickhouse } from "../../../testing";
import { readErrorSeries } from "./read-error-series";

const clickhouse = createTestClickhouse();
const projectId = `error-series-${crypto.randomUUID()}`;
const base = Math.floor(Date.now() / 3_600_000) * 3_600_000 - 6 * 3_600_000;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};

const at = (minutes: number) => new Date(base + minutes * 60_000).toISOString();

beforeAll(async () => {
  const values = (
    [
      ["f1", 10],
      ["f1", 70],
      ["f1", 80],
      ["f2", 70],
      ["f1", 300],
    ] as const
  ).map(([fingerprint, minutes]) =>
    buildTestErrorRow({
      id: crypto.randomUUID(),
      project_id: projectId,
      fingerprint,
      timestamp: at(minutes),
    }),
  );

  await clickhouse.insert({ table: "error_events", columns: Object.keys(values[0] ?? {}), values });
});

afterAll(() => clickhouse.close());

describe("readErrorSeries", () => {
  it("should count the events of one error group in each bucket of the window", async () => {
    const series = await readErrorSeries({
      context,
      projectId,
      fingerprint: "f1",
      from: at(0),
      to: at(180),
      buckets: 3,
    });

    expect(series.buckets.map((bucket) => [Date.parse(bucket.timestamp), bucket.count])).toEqual([
      [base, 1],
      [base + 3_600_000, 2],
      [base + 7_200_000, 0],
    ]);
  });
});
