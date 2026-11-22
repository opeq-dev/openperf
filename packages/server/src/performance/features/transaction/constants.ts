import { NS_PER_MS } from "../../../platform/clickhouse";

export const transactionSummaryColumns = ["total", "failures", "duration_state", "users_state"];

export const durationPercentiles = `quantilesTDigestMerge(0.5, 0.75, 0.95, 0.99)(duration_state) AS durations,
  durations[1] / ${NS_PER_MS} AS p50,
  durations[2] / ${NS_PER_MS} AS p75,
  durations[3] / ${NS_PER_MS} AS p95,
  durations[4] / ${NS_PER_MS} AS p99`;

export const rollupSummaryAggregates = `
  sum(total) AS total,
  ${durationPercentiles},
  sum(failures) / total AS failure_rate,
  uniqCombinedMerge(12)(users_state) AS users`;

export const rollupTransactionAggregates = `
  any(op) AS op,
  any(platform) AS platform,
  any(service_name) AS service_name,
  max(last_seen) AS last_seen,
  ${rollupSummaryAggregates}`;

export const transactionSorts = [
  "name",
  "count",
  "p50",
  "p95",
  "p99",
  "failureRate",
  "users",
  "lastSeen",
] as const;
