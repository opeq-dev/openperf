import { describe, expect, it } from "bun:test";

import type { PerformanceTransactionsData } from "@/libs/api";

import type { PerformanceSectionId } from "../constants";
import { toTransactionListQuery } from "./toTransactionListQuery";

type TransactionListQuery = PerformanceTransactionsData["query"];

const params = { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z", limit: 10 };

describe("toTransactionListQuery", () => {
  it.each<{ expected: Partial<TransactionListQuery>; section: PerformanceSectionId }>([
    { section: "backend", expected: { platform: ["server"] } },
    { section: "frontend", expected: { platform: ["browser"], op: ["pageload"] } },
  ])("should narrow the $section list to its transactions", ({ section, expected }) => {
    expect(toTransactionListQuery(section, params)).toEqual({ ...params, ...expected, limit: 50 });
  });
});
