import { sum } from "radashi";

import {
  buildRollupSource,
  errorGroupStatsHourly,
  readCount,
  readGridSeries,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_GROUP_REGISTRY } from "../../constants";
import { toErrorGroupCacheTags } from "../../libs/cache";
import { buildErrorRegistryFilter, buildErrorSourceFilter } from "../../libs/filters";
import type { ErrorGroupsFilter } from "../../types";
import type { ErrorEventSeries } from "./error-event-series-schema";

interface ReadErrorEventSeriesParams {
  buckets: number;
  context: TelemetryContext;
  filter: Omit<ErrorGroupsFilter, "limit" | "offset" | "since" | "sort">;
  projectIds: readonly string[];
}

const COLUMNS = ["project_id", "fingerprint", "cnt"];

const COUNTS = ["count", "regressed", "unhandled"];

export const readErrorEventSeries = async ({
  buckets,
  context,
  filter,
  projectIds,
}: ReadErrorEventSeriesParams): Promise<ErrorEventSeries> => {
  const skip = projectIds.length === 0 || filter.release?.length === 0;
  const where = buildErrorSourceFilter({ ...filter, projectIds });
  const registry = buildErrorRegistryFilter(filter);
  const join = `INNER JOIN (${ERROR_GROUP_REGISTRY}) AS registry USING (project_id, fingerprint)${
    registry.sql ? `\n     WHERE ${registry.sql}` : ""
  }`;
  const series = await readGridSeries({
    context,
    from: filter.from,
    to: filter.to,
    buckets,
    skip,
    projectIds,
    tags: toErrorGroupCacheTags(projectIds),
    build: ({ bucketSeconds }) => {
      const current = buildRollupSource({
        rollup: errorGroupStatsHourly,
        where,
        columns: COLUMNS,
        bucketSeconds,
      });

      return {
        sources: {
          counts: `SELECT bucket,
       sum(cnt) AS count,
       sumIf(cnt, status = 'regressed') AS regressed,
       sumIf(cnt, handled = 'unhandled') AS unhandled
     FROM (${current.sql}) AS stats
     ${join}
     GROUP BY bucket`,
        },
        columns: COUNTS.map((count) => `coalesce(counts.${count}, 0) AS ${count}`),
        parameters: { ...current.parameters, ...registry.parameters, projectIds },
      };
    },
    toBucket: (row) => ({
      count: readCount(row.count),
      regressed: readCount(row.regressed),
      unhandled: readCount(row.unhandled),
    }),
  });

  return {
    ...series,
    total: sum(series.buckets, (bucket) => bucket.count),
  };
};
