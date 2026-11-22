import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readBackendOverview } from "./read-backend-overview";

interface PeriodRows {
  domains?: Row[];
  ops?: Row[];
  queries?: Row[];
  transactions?: Row[];
}

const toScope = (rows: PeriodRows) => ({
  read: createReadStub((sql) => {
    if (sql.includes("GROUP BY op")) {
      return rows.ops ?? [];
    }

    if (sql.includes("GROUP BY description")) {
      return rows.queries ?? [];
    }

    if (sql.includes("GROUP BY server_address")) {
      return rows.domains ?? [];
    }

    return sql.includes("GROUP BY transaction") ? (rows.transactions ?? []) : [];
  }).read,
  projectIds: ["p1"],
  from: "2026-09-13T00:00:00.000Z",
  to: "2026-09-13T01:00:00.000Z",
  bucketSeconds: 3600,
  windowMinutes: 60,
});

const readOverview = (current: PeriodRows, previous: PeriodRows) =>
  readBackendOverview({ ...toScope(current), previous: toScope(previous) });

const opRow = (op: string, timeSpent: number) => ({
  op,
  total: 1,
  time_spent_ms: timeSpent,
  p95: 0,
});

const queryRow = (description: string, avg: number) => ({
  description,
  db_system: "postgresql",
  total: 10,
  avg_ms: avg,
  time_spent_ms: avg * 10,
  time_spent_share: 0.5,
});

const transactionRow = (transaction: string, p95: number) => ({
  transaction,
  op: "http.server",
  project_id: "p1",
  platform: "server",
  service_name: "api",
  last_seen: "2026-11-09T00:00:00.000Z",
  total: 100,
  p95,
  failure_rate: 0,
  time_share: 0.4,
  count_rank: 1,
  time_rank: 1,
});

describe("readBackendOverview", () => {
  it("should compare each operation's share of time with the previous range", async () => {
    const overview = await readOverview(
      { ops: [opRow("db", 60), opRow("http.client", 40)] },
      { ops: [opRow("db", 90), opRow("cache.get", 10)] },
    );

    expect(overview.breakdown.map((row) => [row.op, row.share, row.previousShare])).toEqual([
      ["db", 0.6, 0.9],
      ["http.client", 0.4, 0],
    ]);
  });

  it("should rate a query against its average in the previous range", async () => {
    const overview = await readOverview(
      { queries: [queryRow("SELECT orders", 300), queryRow("SELECT users", 50)] },
      { queries: [queryRow("SELECT orders", 100)] },
    );

    expect(overview.queries.map((row) => [row.description, row.previousAvg, row.health])).toEqual([
      ["SELECT orders", 100, "critical"],
      ["SELECT users", null, "normal"],
    ]);
  });

  it("should report endpoints that got slower and list endpoints by their share of time", async () => {
    const overview = await readOverview(
      { transactions: [transactionRow("GET /orders", 300)] },
      { transactions: [transactionRow("GET /orders", 100)] },
    );

    expect(overview.changes.map((row) => [row.transaction, row.change.kind])).toEqual([
      ["GET /orders", "slower"],
    ]);
    expect(overview.timeShare.map((row) => [row.transaction, row.timeShare])).toEqual([
      ["GET /orders", 0.4],
    ]);
  });

  it("should return empty lists when nothing was recorded", async () => {
    const overview = await readOverview({}, {});

    expect([
      overview.changes,
      overview.breakdown,
      overview.timeShare,
      overview.queries,
      overview.domains,
    ]).toEqual([[], [], [], [], []]);
  });
});
