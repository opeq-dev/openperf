import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readTransactionVitals } from "./read-transaction-vitals";

interface ReadVitalsParams {
  before?: Row[];
  series: Row[];
  totals: Row[];
}

const readVitals = ({ before = [], series, totals }: ReadVitalsParams) => {
  const { read } = createReadStub((sql) => (sql.startsWith("WITH grid") ? series : totals));

  return readTransactionVitals({
    read,
    previous: { read: createReadStub((sql) => (sql.startsWith("WITH grid") ? [] : before)).read },
    where: { sql: "1", parameters: {} },
    bucketSeconds: 60,
  });
};

describe("readTransactionVitals", () => {
  it("should report no vitals when none were measured", async () => {
    expect(await readVitals({ totals: [{ lcp_count: "0" }], series: [] })).toEqual({
      vitals: null,
      vitalSeries: null,
      pageMetrics: null,
    });
  });

  it("should score the page, chart its vitals and count its users against the previous period", async () => {
    const result = await readVitals({
      totals: [{ lcp_count: "2", lcp_p75: 1800, lcp_good: "2", users: "5" }],
      series: [{ timestamp: "2026-09-25T00:00:00.000Z", lcp_p75: 1800, users: "5" }],
      before: [{ lcp_count: "1", lcp_p75: 9000, lcp_poor: "1", users: "4" }],
    });
    expect(result.vitalSeries?.buckets).toMatchObject([{ lcp: 1800 }]);
    expect(result.pageMetrics?.score.unit).toBe("score");
    expect(result.pageMetrics?.score.value).toBeGreaterThanOrEqual(90);
    expect(result.pageMetrics?.score.previous).toBeLessThan(50);
    expect(result.pageMetrics?.users).toMatchObject({ unit: "count", value: 5, previous: 4 });
    expect(result.pageMetrics?.users.buckets).toMatchObject([{ value: 5 }]);
  });
});
