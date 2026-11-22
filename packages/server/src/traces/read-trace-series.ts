import { unique } from "radashi";

import {
  buildBucketExpression,
  joinPredicates,
  readCount,
  readGridSeries,
  type TelemetryContext,
} from "../platform/clickhouse";
import { buildTraceFilters } from "./build-trace-filters";
import type { TraceSeries } from "./trace-series-schema";
import type { TraceSeriesFilter } from "./types";

interface ReadTraceSeriesParams {
  context: TelemetryContext;
  filter: TraceSeriesFilter;
  projectIds: readonly string[];
}

export const readTraceSeries = ({
  context,
  projectIds,
  filter,
}: ReadTraceSeriesParams): Promise<TraceSeries> => {
  return readGridSeries({
    context,
    from: filter.from,
    to: filter.to,
    buckets: filter.buckets,
    skip: projectIds.length === 0,
    projectIds,
    build: () => {
      const filters = buildTraceFilters({ projectIds, filter });
      const rows = joinPredicates([
        filters.rows,
        {
          sql: "day BETWEEN toDate(parseDateTime64BestEffort({from:String}, 6, 'UTC')) - 1 AND toDate(parseDateTime64BestEffort({to:String}, 6, 'UTC')) + 1",
          parameters: {},
        },
      ]);

      return {
        sources: {
          counts: `SELECT ${buildBucketExpression("first_start")} AS bucket,
              countIf(error_count = 0) AS ok,
              countIf(error_count > 0) AS failed
            FROM (
              SELECT project_id, trace_id, ${unique([...filters.columns, "sum(error_count) AS error_count"]).join(", ")}
              FROM traces_daily
              WHERE ${rows.sql}
              GROUP BY project_id, trace_id
              HAVING ${filters.traces.sql}
            )
            GROUP BY bucket`,
        },
        columns: ["coalesce(counts.ok, 0) AS ok", "coalesce(counts.failed, 0) AS failed"],
        parameters: { ...rows.parameters, ...filters.traces.parameters },
      };
    },
    toBucket: (row) => ({ ok: readCount(row.ok), failed: readCount(row.failed) }),
  });
};
