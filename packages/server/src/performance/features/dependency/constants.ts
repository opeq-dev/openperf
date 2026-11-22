import { NS_PER_MS } from "../../../platform/clickhouse";

export const dependencySorts = ["timeSpent", "count", "avg", "p95", "failureRate"] as const;

export type DependencySort = (typeof dependencySorts)[number];

export const dependencyColumns = [
  "total",
  "failures",
  "duration_sum",
  "duration_state",
  "segments_state",
];

export const statusRateColumns = ["status_4xx", "status_5xx"];

export const dependencyAggregates = `sum(total) AS total,
  sum(duration_sum) / ${NS_PER_MS} AS time_spent_ms,
  time_spent_ms / total AS avg_ms,
  quantileTDigestMerge(0.95)(duration_state) / ${NS_PER_MS} AS p95_ms,
  sum(failures) / total AS failure_rate,
  total / nullIf(uniqCombinedMerge(12)(segments_state), 0) AS per_transaction`;

export const opBreakdownColumns = `op, sum(total) AS total,
  sum(duration_sum) / ${NS_PER_MS} AS time_spent_ms,
  quantileTDigestMerge(0.95)(duration_state) / ${NS_PER_MS} AS p95`;

export const timeSpentShare = "time_spent_ms / sum(time_spent_ms) OVER () AS time_spent_share";

export const statusRates = `sum(status_4xx) / total AS status_4xx_rate,
  sum(status_5xx) / total AS status_5xx_rate`;

export const dependencySortColumns: Record<DependencySort, string> = {
  timeSpent: "time_spent_ms",
  count: "total",
  avg: "avg_ms",
  p95: "p95_ms",
  failureRate: "failure_rate",
};
