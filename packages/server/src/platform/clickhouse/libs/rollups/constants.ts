import { webVitalNames, webVitalThresholds } from "@openperf/shared";

import type { Rollup } from "./types";

const dimensions = (...names: string[]) => Object.fromEntries(names.map((name) => [name, name]));

const statusClass = (from: number, to?: number) => {
  return `countIf(http_status_code >= ${from}${to === undefined ? "" : ` AND http_status_code < ${to}`})`;
};

export const transactionsHourly: Rollup = {
  table: "transactions_hourly",
  source: "spans",
  time: "start_time",
  filter: "is_transaction AND transaction != ''",
  columns: {
    ...dimensions("project_id", "platform", "transaction", "op", "environment", "service_name"),
    total: "count()",
    failures: "countIf(status = 'error')",
    duration_sum: "sum(duration_ns)",
    duration_max: "max(duration_ns)",
    duration_state: "quantilesTDigestState(0.5, 0.75, 0.95, 0.99)(duration_ns)",
    users_state: "uniqCombinedStateIf(12)(user_id, user_id != '')",
    last_seen: "max(start_time)",
  },
};

export const transactionStatsHourly: Rollup = {
  table: "transaction_stats_hourly",
  source: "spans",
  time: "start_time",
  filter: "is_transaction",
  columns: {
    ...dimensions("project_id", "platform", "environment"),
    total: "count()",
    failures: "countIf(status = 'error')",
    satisfied: "countIf(status != 'error' AND duration_ns <= 500000000)",
    tolerating:
      "countIf(status != 'error' AND duration_ns > 500000000 AND duration_ns <= 2000000000)",
    status_2xx: "countIf(http_status_code BETWEEN 200 AND 299)",
    status_3xx: "countIf(http_status_code BETWEEN 300 AND 399)",
    status_4xx: "countIf(http_status_code BETWEEN 400 AND 499)",
    status_5xx: "countIf(http_status_code >= 500)",
    status_other: "countIf(http_status_code < 200)",
    duration_state: "quantilesTDigestState(0.5, 0.75, 0.95, 0.99)(duration_ns)",
  },
};

export const dependencyHourly: Rollup = {
  table: "dependency_hourly",
  source: "spans",
  time: "start_time",
  filter: "category IN ('db', 'http')",
  columns: {
    ...dimensions(
      "project_id",
      "category",
      "platform",
      "environment",
      "description",
      "db_system",
      "server_address",
    ),
    total: "count()",
    failures: "countIf(status = 'error')",
    duration_sum: "sum(duration_ns)",
    duration_max: "max(duration_ns)",
    last_failure: "maxIf(start_time, status = 'error')",
    status_2xx: statusClass(200, 300),
    status_3xx: statusClass(300, 400),
    status_4xx: statusClass(400, 500),
    status_5xx: statusClass(500),
    duration_state: "quantileTDigestState(0.95)(duration_ns)",
    segments_state: "uniqCombinedStateIf(12)(trace_id, segment_id, segment_id != '')",
  },
};

export const dependencyCallersHourly: Rollup = {
  table: "dependency_callers_hourly",
  source: "spans",
  time: "start_time",
  filter: "category IN ('db', 'http') AND segment_id != ''",
  columns: {
    ...dimensions(
      "project_id",
      "category",
      "platform",
      "segment_transaction",
      "segment_op",
      "environment",
      "description",
      "db_system",
      "server_address",
    ),
    total: "count()",
    failures: "countIf(status = 'error')",
    duration_sum: "sum(duration_ns)",
    status_4xx: statusClass(400, 500),
    status_5xx: statusClass(500),
    duration_state: "quantileTDigestState(0.95)(duration_ns)",
    segments_state: "uniqCombinedState(12)(trace_id, segment_id)",
  },
};

export const spanOpsHourly: Rollup = {
  table: "span_ops_hourly",
  source: "spans",
  time: "start_time",
  filter: "NOT is_transaction AND op NOT IN ('web.vitals', 'browser.exception')",
  columns: {
    ...dimensions(
      "project_id",
      "platform",
      "segment_transaction",
      "segment_op",
      "environment",
      "op",
    ),
    total: "count()",
    duration_sum: "sum(duration_ns)",
    duration_state: "quantileTDigestState(0.95)(duration_ns)",
  },
};

export const browserPagesHourly: Rollup = {
  table: "browser_pages_hourly",
  source: "spans",
  time: "start_time",
  filter: "platform = 'browser' AND op IN ('pageload', 'web.vitals')",
  columns: {
    ...dimensions("project_id", "environment", "transaction"),
    page_views: "countIf(op = 'pageload')",
    users_state: "uniqCombinedStateIf(12)(user_id, user_id != '')",
    page_load_state: "quantileTDigestStateIf(0.75)(duration_ns, op = 'pageload')",
    last_seen: "max(start_time)",
    ...Object.fromEntries(
      webVitalNames.flatMap((name) => {
        const { good, poor } = webVitalThresholds[name];
        const present = `mapContains(measurements, '${name}')`;
        const value = `measurements['${name}']`;

        return [
          [`${name}_count`, `countIf(${present})`],
          [`${name}_good`, `countIf(${present} AND ${value} <= ${good})`],
          [`${name}_fair`, `countIf(${present} AND ${value} > ${good} AND ${value} <= ${poor})`],
          [`${name}_poor`, `countIf(${present} AND ${value} > ${poor})`],
          [`${name}_state`, `quantileTDigestStateIf(0.75)(${value}, ${present})`],
        ];
      }),
    ),
  },
};

export const errorGroupStatsHourly: Rollup = {
  table: "error_group_stats_hourly",
  source: "error_events",
  time: "timestamp",
  columns: {
    ...dimensions("project_id", "fingerprint", "environment", "service_name", "version"),
    cnt: "count()",
    users_state: "uniqCombinedStateIf(12)(user_id, user_id != '')",
    first_seen: "min(timestamp)",
    last_seen: "max(timestamp)",
  },
};
