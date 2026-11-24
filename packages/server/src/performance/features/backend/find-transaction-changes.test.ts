import { describe, expect, it } from "bun:test";

import type { TransactionListItem } from "../transaction";
import { findTransactionChanges } from "./find-transaction-changes";

const summary = (fields: Partial<TransactionListItem>): TransactionListItem => ({
  projectId: "p1",
  transaction: "GET /users",
  op: "http.server",
  platform: "server",
  count: 1000,
  perMinute: 10,
  p50: 50,
  p75: 80,
  p95: 100,
  p99: 200,
  failureRate: 0,
  users: 0,
  lastSeenAt: "2026-11-09T00:00:00.000Z",
  ...fields,
});

describe("findTransactionChanges", () => {
  it("should report an endpoint whose p95 grew by a quarter as slower", () => {
    const [row] = findTransactionChanges({
      current: [summary({ p95: 300 })],
      previous: [summary({ p95: 200 })],
    });

    expect(row?.change).toEqual({ kind: "slower", unit: "duration", before: 200, after: 300 });
  });

  it("should report a rising failure rate before a latency change", () => {
    const [row] = findTransactionChanges({
      current: [summary({ p95: 300, failureRate: 0.06 })],
      previous: [summary({ p95: 200, failureRate: 0.004 })],
    });

    expect(row?.change.kind).toBe("failing");
  });

  it("should list failing endpoints before slower and faster ones", () => {
    const rows = findTransactionChanges({
      current: [
        summary({ transaction: "a", p95: 50 }),
        summary({ transaction: "b", p95: 300 }),
        summary({ transaction: "c", failureRate: 0.05 }),
      ],
      previous: [
        summary({ transaction: "a", p95: 100 }),
        summary({ transaction: "b", p95: 100 }),
        summary({ transaction: "c" }),
      ],
    });

    expect(rows.map((row) => row.change.kind)).toEqual(["failing", "slower", "faster"]);
  });

  it("should compare an endpoint only with the same endpoint of the same project", () => {
    const rows = findTransactionChanges({
      current: [summary({ projectId: "p1", p95: 300 }), summary({ projectId: "p2", p95: 100 })],
      previous: [summary({ projectId: "p1", p95: 100 }), summary({ projectId: "p2", p95: 100 })],
    });

    expect(rows.map((row) => [row.projectId, row.change.kind])).toEqual([["p1", "slower"]]);
  });

  it("should skip endpoints with too few calls or a small absolute change", () => {
    const rows = findTransactionChanges({
      current: [
        summary({ transaction: "a", count: 5, p95: 400 }),
        summary({ transaction: "b", p95: 14 }),
      ],
      previous: [summary({ transaction: "a", p95: 100 }), summary({ transaction: "b", p95: 8 })],
    });

    expect(rows).toEqual([]);
  });

  it("should skip an endpoint whose p95 moved by less than a quarter", () => {
    expect(
      findTransactionChanges({
        current: [summary({ p95: 220 })],
        previous: [summary({ p95: 200 })],
      }),
    ).toEqual([]);
  });

  it("should rank changes of one kind by their impact across calls", () => {
    const rows = findTransactionChanges({
      current: [
        summary({ transaction: "a", p95: 300 }),
        summary({ transaction: "b", p95: 300, count: 5000 }),
      ],
      previous: [summary({ transaction: "a", p95: 200 }), summary({ transaction: "b", p95: 200 })],
    });

    expect(rows.map((row) => row.transaction)).toEqual(["b", "a"]);
  });
});
