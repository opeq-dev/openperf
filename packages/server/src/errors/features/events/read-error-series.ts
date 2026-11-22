import {
  buildProjectFilter,
  buildRollupSource,
  errorGroupStatsHourly,
  joinPredicates,
  readCount,
  readGridSeries,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import type { CountSeries } from "./count-series-schema";

interface ReadErrorSeriesParams {
  buckets: number;
  context: TelemetryContext;
  fingerprint: string;
  from: string;
  projectId: string;
  to: string;
}

export const readErrorSeries = ({
  context,
  projectId,
  fingerprint,
  from,
  to,
  buckets,
}: ReadErrorSeriesParams): Promise<CountSeries> => {
  return readGridSeries({
    context,
    from,
    to,
    buckets,
    projectIds: [projectId],
    build: ({ bucketSeconds }) => {
      const source = buildRollupSource({
        rollup: errorGroupStatsHourly,
        where: joinPredicates([
          buildProjectFilter([projectId]),
          { sql: "fingerprint = {fingerprint:String}", parameters: { fingerprint } },
        ]),
        columns: ["cnt"],
        bucketSeconds,
      });

      return {
        sources: {
          counts: `SELECT bucket, sum(cnt) AS total FROM (${source.sql}) GROUP BY bucket`,
        },
        columns: ["coalesce(counts.total, 0) AS total"],
        parameters: source.parameters,
      };
    },
    toBucket: (row) => ({ count: readCount(row.total) }),
  });
};
