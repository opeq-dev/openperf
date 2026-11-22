import type { ReleaseCounts, ReleaseMetrics } from "../../types";

interface ToReleaseCountsParams {
  metrics: ReleaseMetrics | undefined;
  newIssues: number;
}

export const toReleaseCounts = ({ metrics, newIssues }: ToReleaseCountsParams): ReleaseCounts => ({
  transactions: metrics?.transactions ?? 0,
  failed: metrics?.failed ?? 0,
  errors: metrics?.errors ?? 0,
  newIssues,
});
