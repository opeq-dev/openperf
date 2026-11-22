import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readTransactionDetail } from "./read-transaction-detail";
import type { TransactionDetailFilter } from "./types";

const window = { from: "2026-09-25T00:00:00.000Z", to: "2026-09-26T00:00:00.000Z" };

const summary: Row = {
  transaction: "GET /cart",
  op: "http.server",
  platform: "server",
  service_name: "api",
  total: "120",
  p50: 10,
  p75: 20,
  p95: 30,
  p99: 40,
  failure_rate: 0.05,
  users: "7",
  last_seen: "2026-09-25T12:00:00.000Z",
};

const vitalsSql = "FROM browser_pages_hourly";

const run = async (input: Partial<TransactionDetailFilter>, answer?: (sql: string) => Row[]) => {
  const stub = createReadStub(answer);

  const result = await readTransactionDetail({
    read: stub.read,
    projectIds: ["p1"],
    query: { name: "GET /cart", platform: "server", ...input },
    windowMinutes: 60,
    bucketSeconds: 3600,
    ...window,
    previous: {
      read: stub.read,
      from: "2026-09-24T00:00:00.000Z",
      to: window.from,
      windowMinutes: 60,
    },
  });

  return { result, reads: stub.reads };
};

const withSummary = (sql: string) =>
  sql.includes("{transaction:String} AS transaction") ? [summary] : [];

describe("readTransactionDetail", () => {
  it("should return nothing when the transaction has no spans in the window", async () => {
    expect((await run({})).result).toBeNull();
  });

  it("should summarise the transaction from the rollup row", async () => {
    const { result } = await run({}, withSummary);
    expect(result).toMatchObject({
      transaction: "GET /cart",
      op: "http.server",
      platform: "server",
      summary: { count: 120, perMinute: 2, p95: 30, users: 7 },
      vitals: null,
      vitalSeries: null,
      pageMetrics: null,
    });
  });

  it.each<{ expected: boolean; input: Partial<TransactionDetailFilter>; name: string }>([
    { name: "a server transaction", input: {}, expected: false },
    { name: "a browser page load", input: { platform: "browser" }, expected: true },
    {
      name: "a browser navigation",
      input: { platform: "browser", op: "navigation" },
      expected: false,
    },
  ])("should read web vitals only for page loads, given $name", async ({ input, expected }) => {
    const { reads } = await run(input, withSummary);
    expect(reads.some((read) => read.sql.includes(vitalsSql))).toBe(expected);
  });

  it("should read the slowest transactions only inside the hours that hold them", async () => {
    const { reads } = await run({}, (sql) => {
      if (sql.includes("AS rank")) {
        return [{ bucket: "2026-09-25T12:00:00.000Z" }];
      }

      return withSummary(sql);
    });
    const slowest = reads.filter((read) => read.sql.includes("ORDER BY duration_ns DESC"));
    expect(slowest).toHaveLength(1);
    expect(slowest[0]?.parameters).toMatchObject({ sampleHour0: "2026-09-25T12:00:00.000Z" });
  });

  it("should skip the slowest transactions when the rollup has no hours", async () => {
    const { reads } = await run({}, withSummary);
    expect(reads.some((read) => read.sql.includes("ORDER BY duration_ns DESC"))).toBe(false);
  });
});
