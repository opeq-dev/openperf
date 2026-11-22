import { severities } from "@openperf/shared";

import {
  buildBucketExpression,
  buildHourBetween,
  buildInFilter,
  buildProjectFilter,
  HOUR_SECONDS,
  joinPredicates,
  type Predicate,
} from "../platform/clickhouse";
import { buildLogFilters } from "./build-log-filters";
import type { LogFilter } from "./types";

interface BuildLogCountsParams {
  bucketSeconds: number;
  filter: LogFilter;
  projectIds: readonly string[];
}

export const buildLogCounts = ({
  projectIds,
  filter,
  bucketSeconds,
}: BuildLogCountsParams): Predicate => {
  if (bucketSeconds >= HOUR_SECONDS && !filter.message && !filter.traceId && !filter.errorGroup) {
    const where = joinPredicates([
      buildProjectFilter(projectIds),
      buildHourBetween(),
      buildInFilter({ column: "environment", values: filter.environment }),
      buildInFilter({ column: "service_name", values: filter.service }),
    ]);

    return {
      sql: `SELECT ${buildBucketExpression("hour")} AS bucket,
              ${severities
                .map((severity) =>
                  !filter.severity?.length || filter.severity.includes(severity)
                    ? `sum(${severity}) AS ${severity}`
                    : `toUInt64(0) AS ${severity}`,
                )
                .join(", ")}
            FROM logs_hourly WHERE ${where.sql}
            GROUP BY 1`,
      parameters: where.parameters,
    };
  }

  const where = joinPredicates([buildProjectFilter(projectIds), buildLogFilters(filter)]);

  return {
    sql: `SELECT ${buildBucketExpression("timestamp")} AS bucket,
            ${severities
              .map((severity) => `countIf(severity = '${severity}') AS ${severity}`)
              .join(", ")}
          FROM logs WHERE ${where.sql}
          GROUP BY 1`,
    parameters: where.parameters,
  };
};
