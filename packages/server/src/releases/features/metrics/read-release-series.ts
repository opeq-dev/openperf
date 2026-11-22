import {
  buildHourBetween,
  HOUR_SECONDS,
  joinPredicates,
  readCount,
  readGridSeries,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import type { ReleaseScope } from "../../types";
import { buildReleaseScope } from "./build-release-scope";
import type { ReleaseSeries } from "./release-series-schema";

interface ReadReleaseSeriesParams extends ReleaseScope {
  buckets: number;
  context: TelemetryContext;
  from: string;
  to: string;
}

export const readReleaseSeries = ({
  context,
  ...params
}: ReadReleaseSeriesParams): Promise<ReleaseSeries> => {
  const releaseScope = buildReleaseScope(params);

  return readGridSeries({
    context,
    from: params.from,
    to: params.to,
    buckets: params.buckets,
    minBucketSeconds: HOUR_SECONDS,
    projectIds: releaseScope.projectIds,
    skip: params.refs.length === 0,
    build: () => {
      const scope = joinPredicates([releaseScope, buildHourBetween()]);
      const bucket = `toDateTime64(toStartOfInterval(hour, INTERVAL {bucketSeconds:UInt32} SECOND), 6, 'UTC')`;

      return {
        sources: {
          errors: `SELECT ${bucket} AS bucket, sum(cnt) AS errors
            FROM release_errors_hourly
            WHERE ${scope.sql}
            GROUP BY bucket`,
          transactions: `SELECT ${bucket} AS bucket, countMerge(cnt_state) AS transactions,
              countIfMerge(err_state) AS failed
            FROM release_transactions_hourly
            WHERE ${scope.sql}
            GROUP BY bucket`,
        },
        columns: [
          "coalesce(errors.errors, 0) AS errors",
          "coalesce(transactions.transactions, 0) AS transactions",
          "coalesce(transactions.failed, 0) AS failed",
        ],
        parameters: scope.parameters,
      };
    },
    toBucket: (row) => ({
      errors: readCount(row.errors),
      transactions: readCount(row.transactions),
      failed: readCount(row.failed),
    }),
  });
};
