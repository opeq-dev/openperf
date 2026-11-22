import { isNullish } from "radashi";

import { NS_PER_MS } from "../../../platform/clickhouse";
import type { ReleaseMetrics } from "../../types";
import type { ReleaseStats } from "./release-stats-schema";
import { toReleaseCounts } from "./to-release-counts";
import { toReleaseRates } from "./to-release-rates";

interface ToReleaseStatsParams {
  metrics: ReleaseMetrics | undefined;
  newIssues: number;
}

const toMs = (ns: null | number | undefined) => (isNullish(ns) ? null : ns / NS_PER_MS);

export const toReleaseStats = ({ metrics, newIssues }: ToReleaseStatsParams): ReleaseStats => {
  const rates = toReleaseRates(toReleaseCounts({ metrics, newIssues }));

  return {
    errors: rates.errors,
    transactions: rates.transactions,
    failureRate: rates.failureRate,
    errorsPerK: rates.errorsPerK,
    firstSeenAt: metrics?.firstSeenAt ?? null,
    lastSeenAt: metrics?.lastSeenAt ?? null,
    users: metrics?.users ?? 0,
    issues: metrics?.issues ?? 0,
    affectedUsers: metrics?.affectedUsers ?? 0,
    newIssues,
    p50Ms: toMs(metrics?.p50Ns),
    p95Ms: toMs(metrics?.p95Ns),
  };
};
