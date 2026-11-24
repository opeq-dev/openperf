import { describe, expect, it } from "bun:test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readFrontendOverview } from "./read-frontend-overview";

interface ReadOverviewParams {
  pages: Row[];
  requests: Row[];
  series: Row[];
  summary: Row[];
}

const readOverview = (rows: ReadOverviewParams) => {
  const scope = {
    read: createReadStub((sql) => {
      if (sql.includes("WITH grid")) {
        return sql.includes("page_load_p75") ? rows.series : rows.requests;
      }

      return sql.includes("GROUP BY transaction") ? rows.pages : rows.summary;
    }).read,
    projectIds: ["p1"],
    from: "2026-09-13T00:00:00.000Z",
    to: "2026-09-13T02:00:00.000Z",
    bucketSeconds: 3600,
    windowMinutes: 120,
  };

  return readFrontendOverview({ ...scope, previous: scope });
};

const pageRow = (transaction: string, lcp: null | number) => ({
  transaction,
  page_views: 5,
  last_seen: "2026-09-13T01:00:00.000Z",
  lcp_count: lcp === null ? 0 : 5,
  lcp_p75: lcp,
  lcp_good: 5,
  lcp_fair: 0,
  lcp_poor: 0,
});

const visited = {
  summary: [
    {
      page_views: 40,
      users: 8,
      page_load_p75: 900,
      lcp_count: 10,
      lcp_p75: 2000,
      lcp_good: 7,
      lcp_fair: 2,
      lcp_poor: 1,
      cls_count: 10,
      cls_p75: 0.3,
      cls_good: 5,
      cls_fair: 0,
      cls_poor: 5,
    },
  ],
  series: [
    { timestamp: "2026-09-13T00:00:00.000Z", users: 3, page_load_p75: 1000, lcp_p75: 2500 },
    { timestamp: "2026-09-13T01:00:00.000Z", users: 6, page_load_p75: 800, lcp_p75: null },
  ],
  requests: [
    { timestamp: "2026-09-13T00:00:00.000Z", total: 10, failures: 1 },
    { timestamp: "2026-09-13T01:00:00.000Z", total: 0, failures: 0 },
  ],
  pages: [
    pageRow("/fast", 1000),
    pageRow("/unscored", null),
    pageRow("/fair", 3000),
    pageRow("/slow", 5000),
  ],
};

describe("readFrontendOverview", () => {
  it("should score the web vitals of the whole range and of each bucket", async () => {
    const overview = await readOverview(visited);

    expect(overview.score.value).toBe(71);
    expect(overview.score.buckets.map((bucket) => bucket.value === null)).toEqual([false, true]);
    expect(overview.vitals.lcp?.p75).toBe(2000);
  });

  it("should report the share of failed requests and skip buckets without requests", async () => {
    const overview = await readOverview(visited);

    expect(overview.failures.value).toBe(0.1);
    expect(overview.failures.buckets.map((bucket) => bucket.value)).toEqual([0.1, null]);
  });

  it("should leave every metric empty when nothing was reported", async () => {
    const overview = await readOverview({ summary: [], series: [], requests: [], pages: [] });

    expect(
      [overview.score, overview.pageLoad, overview.failures, overview.users].map(
        (metric) => metric.value,
      ),
    ).toEqual([null, null, null, null]);
    expect(overview.pagesToFix).toEqual([]);
  });

  it("should list pages with a poor vital before pages that need improvement", async () => {
    const overview = await readOverview(visited);

    expect(overview.pagesToFix.map((page) => [page.transaction, page.health])).toEqual([
      ["/slow", "critical"],
      ["/fair", "degraded"],
    ]);
  });

  it("should score every listed page that reported a vital", async () => {
    const overview = await readOverview(visited);

    expect(overview.pages.map((page) => [page.transaction, page.score])).toEqual([
      ["/fast", 100],
      ["/unscored", null],
      ["/fair", expect.any(Number)],
      ["/slow", 27],
    ]);
  });

  it("should list the page with the slower largest paint first among equally healthy pages", async () => {
    const overview = await readOverview({
      ...visited,
      pages: [pageRow("/slow", 5000), pageRow("/slower", 8000)],
    });

    expect(overview.pagesToFix.map((page) => page.transaction)).toEqual(["/slower", "/slow"]);
  });
});
