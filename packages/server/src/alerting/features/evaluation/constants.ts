import { buildRollupSource, transactionStatsHourly } from "../../../platform/clickhouse";
import type { AlertRuleKind } from "../../../platform/postgres";

export const SPIKE_GROUP_LIMIT = 50;

export const SILENCE_MINUTES = 60;

const metricKinds = ["error_count", "failure_rate", "p95_latency"] as const;

export type MetricKind = (typeof metricKinds)[number];

export const evaluatedKinds: AlertRuleKind[] = ["issue_spike", ...metricKinds];

export const environmentFilter =
  "(empty({environments:Array(String)}) OR has({environments:Array(String)}, environment))";

export const windowStart = "parseDateTime64BestEffort({from:String}, 6, 'UTC')";

export const windowEnd = "parseDateTime64BestEffort({to:String}, 6, 'UTC')";

const transactionStats = buildRollupSource({
  rollup: transactionStatsHourly,
  where: {
    sql: `project_id = {projectId:String} AND ${environmentFilter}`,
    parameters: {},
  },
  columns: ["total", "failures", "duration_state"],
}).sql;

export const metricQueries: Record<MetricKind, string> = {
  error_count: `SELECT sum(cnt) AS total, total AS value
    FROM error_events_spike
    WHERE project_id = {projectId:String}
      AND minute > toStartOfMinute(${windowStart}) AND minute <= toStartOfMinute(${windowEnd})
      AND ${environmentFilter}`,
  failure_rate: `SELECT sum(total) AS total, sum(failures) * 100 / total AS value
    FROM (${transactionStats})`,
  p95_latency: `SELECT sum(total) AS total,
      quantilesTDigestMerge(0.5, 0.75, 0.95, 0.99)(duration_state)[3] / 1e6 AS value
    FROM (${transactionStats})`,
};
