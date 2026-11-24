import { describe, expect, it } from "bun:test";

import { estimateRowCount } from "./estimate-row-count";
import { resolveRates } from "./resolve-rates";

const rates = resolveRates({ volume: 1 });

describe("estimateRowCount", () => {
  it.each([
    { platform: "server", rows: rates.transactionsPerDay * 8 + 60 },
    { platform: "browser", rows: rates.pageViewsPerDay * 3 + 60 },
    { platform: "all", rows: rates.transactionsPerDay * 8 + rates.pageViewsPerDay * 3 + 60 },
  ] as const)("should count only the rows the $platform side writes", ({ platform, rows }) => {
    expect(estimateRowCount({ days: 2, platform, rates })).toBe(2 * rows);
  });
});
