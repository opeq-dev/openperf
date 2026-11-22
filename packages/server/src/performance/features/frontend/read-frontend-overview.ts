import { getLighthouseScore, webVitalNames } from "@openperf/shared";
import { sum } from "radashi";

import { healthRules, type MetricPeriod, toMetric } from "../../libs/metric";
import type { ComparedScope, ReadScope } from "../../types";
import { PAGES_LIMIT, PAGES_SOURCE_LIMIT, PAGES_TO_FIX_LIMIT } from "./constants";
import type { FrontendOverview } from "./frontend-overview-schema";
import { getPageHealth } from "./get-page-health";
import { readBrowserRequests } from "./read-browser-requests";
import { readBrowserSeries } from "./read-browser-series";
import { readBrowserSummary } from "./read-browser-summary";
import { readPages } from "./read-pages";

type FrontendMetric = "failures" | "pageLoad" | "score" | "users";

const healthOrder = { critical: 0, degraded: 1 } as const;

const readPeriod = async (scope: ReadScope) => {
  const [summary, series, requests] = await Promise.all([
    readBrowserSummary(scope),
    readBrowserSeries(scope),
    readBrowserRequests(scope),
  ]);
  const requestCount = sum(requests, (bucket) => bucket.total);

  return {
    vitals: summary.vitals,
    metrics: {
      score: {
        value: getLighthouseScore({ vitals: summary.vitals }),
        series: series.map((bucket) => ({
          timestamp: bucket.timestamp,
          value: getLighthouseScore({ vitals: bucket.vitals }),
        })),
      },
      pageLoad: {
        value: summary.pageViews > 0 ? summary.pageLoadP75 : null,
        series: series.map((bucket) => ({
          timestamp: bucket.timestamp,
          value: bucket.pageLoadP75,
        })),
      },
      failures: {
        value: requestCount > 0 ? sum(requests, (bucket) => bucket.failures) / requestCount : null,
        series: requests.map((bucket) => ({
          timestamp: bucket.timestamp,
          value: bucket.total > 0 ? bucket.failures / bucket.total : null,
        })),
      },
      users: {
        value: summary.pageViews > 0 ? summary.users : null,
        series: series.map((bucket) => ({ timestamp: bucket.timestamp, value: bucket.users })),
      },
    } satisfies Record<FrontendMetric, MetricPeriod>,
  };
};

export const readFrontendOverview = async (scope: ComparedScope): Promise<FrontendOverview> => {
  const [current, previous, found] = await Promise.all([
    readPeriod(scope),
    readPeriod(scope.previous),
    readPages({
      scope,
      vitals: webVitalNames,
      limit: PAGES_SOURCE_LIMIT,
    }),
  ]);
  const pages = found.map((page) =>
    Object.assign(page, { score: getLighthouseScore({ vitals: page.vitals }) }),
  );

  return {
    score: toMetric({
      unit: "score",
      rule: healthRules.score,
      current: current.metrics.score,
      previous: previous.metrics.score,
    }),
    pageLoad: toMetric({
      unit: "duration",
      rule: healthRules.pageLoad,
      current: current.metrics.pageLoad,
      previous: previous.metrics.pageLoad,
    }),
    failures: toMetric({
      unit: "percent",
      rule: healthRules.failureRate,
      current: current.metrics.failures,
      previous: previous.metrics.failures,
    }),
    users: toMetric({
      unit: "count",
      rule: healthRules.users,
      current: current.metrics.users,
      previous: previous.metrics.users,
    }),
    vitals: current.vitals,
    pagesToFix: pages
      .flatMap((page) => {
        const health = getPageHealth(page.vitals);
        return health ? [{ ...page, health }] : [];
      })
      .toSorted(
        (left, right) =>
          healthOrder[left.health] - healthOrder[right.health] ||
          (right.vitals.lcp?.p75 ?? 0) - (left.vitals.lcp?.p75 ?? 0),
      )
      .slice(0, PAGES_TO_FIX_LIMIT),
    pages: pages.slice(0, PAGES_LIMIT),
  };
};
