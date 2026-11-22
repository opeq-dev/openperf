import { describe, expect, it } from "vite-plus/test";

import { toShareRows } from "./to-share-rows";

const op = (name: string, timeSpent: number) => ({ op: name, count: 1, timeSpent, p95: 0 });

const current = [
  op("db", 40),
  op("http.client", 30),
  op("cache.get", 15),
  op("function", 10),
  op("template", 3),
  op("serialize", 2),
];

describe("toShareRows", () => {
  it("should fold every operation after the fourth into one unnamed row", () => {
    const rows = toShareRows({ current, previous: [] });

    expect(rows.map((row) => [row.op, row.share])).toEqual([
      ["db", 0.4],
      ["http.client", 0.3],
      ["cache.get", 0.15],
      ["function", 0.1],
      [null, 0.05],
    ]);
  });

  it("should compare an operation with its own share before, wherever it ranked then", () => {
    const rows = toShareRows({
      current,
      previous: [
        op("template", 50),
        op("serialize", 20),
        op("function", 10),
        op("cache.get", 10),
        op("http.client", 6),
        op("db", 4),
      ],
    });

    expect(rows.map((row) => [row.op, row.previousShare])).toEqual([
      ["db", 0.04],
      ["http.client", 0.06],
      ["cache.get", 0.1],
      ["function", 0.1],
      [null, 0.7],
    ]);
  });

  it("should count an operation that did not run before as a share of zero", () => {
    const [row] = toShareRows({ current: [op("db", 3)], previous: [op("function", 1)] });

    expect(row).toEqual({ op: "db", timeSpent: 3, share: 1, previousShare: 0 });
  });

  it("should leave the previous share empty when nothing ran before", () => {
    const [row] = toShareRows({ current: [op("db", 0)], previous: [] });

    expect(row).toEqual({ op: "db", timeSpent: 0, share: 0, previousShare: null });
  });
});
