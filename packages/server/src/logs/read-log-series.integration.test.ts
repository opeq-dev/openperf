import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { createCache } from "../platform/cache";
import { ReadCache } from "../platform/clickhouse";
import { buildTestLogRow, createTestClickhouse } from "../testing";
import { readLogSeries } from "./read-log-series";

const clickhouse = createTestClickhouse();
const projectId = `log-series-${crypto.randomUUID()}`;
const base = Math.floor(Date.now() / 3_600_000) * 3_600_000 - 6 * 3_600_000;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};
const filter = {
  from: new Date(base).toISOString(),
  to: new Date(base + 2 * 3_600_000).toISOString(),
  buckets: 2,
};

const at = (minutes: number) => new Date(base + minutes * 60_000).toISOString();

beforeAll(async () => {
  const logs = [
    { minutes: 5, severity: "info" },
    { minutes: 10, severity: "info" },
    { minutes: 20, severity: "error" },
    { minutes: 70, severity: "warn" },
  ].map(({ minutes, severity }, index) =>
    buildTestLogRow({
      id: `log-${index}`,
      project_id: projectId,
      timestamp: at(minutes),
      observed_at: at(minutes),
      severity,
    }),
  );

  await clickhouse.insert({ table: "logs", columns: Object.keys(logs[0] ?? {}), values: logs });
});

afterAll(() => clickhouse.close());

describe("readLogSeries", () => {
  it("should count the logs of each severity per bucket", async () => {
    const series = await readLogSeries({ context, projectIds: [projectId], filter });
    const empty = { trace: 0, debug: 0, info: 0, warn: 0, error: 0, fatal: 0 };

    expect(series.buckets).toEqual([
      { ...empty, timestamp: expect.any(String), info: 2, error: 1 },
      { ...empty, timestamp: expect.any(String), warn: 1 },
    ]);
  });

  it("should read nothing when there are no projects", async () => {
    expect(await readLogSeries({ context, projectIds: [], filter })).toMatchObject({
      buckets: [],
    });
  });
});
