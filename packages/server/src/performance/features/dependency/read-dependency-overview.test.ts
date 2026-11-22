import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readDependencyOverview } from "./read-dependency-overview";

const scopes = {
  all: { sql: "scope_all", parameters: {} },
  where: { sql: "scope_where", parameters: {} },
};

interface RunParams {
  before?: Row[];
  summary: Row[];
  total: Row[];
}

const run = ({ before = [], summary, total }: RunParams) =>
  readDependencyOverview({
    read: createReadStub((sql) => {
      if (sql.includes("scope_all")) {
        return total;
      }

      return sql.includes("1 AS extra") ? summary : [];
    }).read,
    from: "2026-09-25T00:00:00.000Z",
    to: "2026-09-25T00:10:00.000Z",
    previous: {
      read: createReadStub((sql) => (sql.startsWith("WITH grid") ? [] : before)).read,
      from: "2026-09-24T23:50:00.000Z",
      to: "2026-09-25T00:00:00.000Z",
      windowMinutes: 10,
    },
    scopes,
    columns: "1 AS extra",
    extraColumns: [],
    toExtras: (row) => ({ extra: row?.extra }),
    windowMinutes: 10,
    bucketSeconds: 60,
  });

describe("readDependencyOverview", () => {
  it("should return nothing when the dependency had no calls", async () => {
    expect(await run({ summary: [{ total: "0" }], total: [{ time_spent_ms: 100 }] })).toBeNull();
  });

  it("should share the dependency time out of all time spent in its category", async () => {
    const overview = await run({
      summary: [{ total: "20", time_spent_ms: 25, extra: "x" }],
      total: [{ time_spent_ms: 100 }],
    });
    expect(overview?.summary).toMatchObject({ count: 20, perMinute: 2, timeSpentShare: 0.25 });
    expect(overview?.extras).toEqual({ extra: "x" });
  });

  it("should report a zero share when the category spent no time", async () => {
    const overview = await run({
      summary: [{ total: "20", time_spent_ms: 25 }],
      total: [{ time_spent_ms: 0 }],
    });
    expect(overview?.summary.timeSpentShare).toBe(0);
  });

  it("should compare the metrics with the previous period", async () => {
    const overview = await run({
      summary: [{ total: "20", failure_rate: 0.1 }],
      total: [{ time_spent_ms: 100 }],
      before: [{ total: "10", failure_rate: 0 }],
    });
    expect(overview?.metrics.throughput).toMatchObject({ unit: "rate", value: 2, previous: 1 });
    expect(overview?.metrics.failures).toMatchObject({ value: 0.1, previous: 0 });
  });
});
