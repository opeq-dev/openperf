import { severities } from "@openperf/shared";

import { readCount, readGridSeries, type TelemetryContext } from "../platform/clickhouse";
import { buildLogCounts } from "./build-log-counts";
import type { LogSeries } from "./log-series-schema";
import type { LogSeriesFilter } from "./types";

interface ReadLogSeriesParams {
  context: TelemetryContext;
  filter: LogSeriesFilter;
  projectIds: readonly string[];
}

export const readLogSeries = ({
  context,
  projectIds,
  filter,
}: ReadLogSeriesParams): Promise<LogSeries> =>
  readGridSeries({
    context,
    from: filter.from,
    to: filter.to,
    buckets: filter.buckets,
    skip: projectIds.length === 0,
    projectIds,
    build: ({ bucketSeconds, window }) => {
      const counts = buildLogCounts({
        projectIds,
        filter: { ...filter, ...window },
        bucketSeconds,
      });

      return {
        sources: { counts: counts.sql },
        columns: severities.map((severity) => `coalesce(counts.${severity}, 0) AS ${severity}`),
        parameters: counts.parameters,
      };
    },
    toBucket: (row) => ({
      trace: readCount(row.trace),
      debug: readCount(row.debug),
      info: readCount(row.info),
      warn: readCount(row.warn),
      error: readCount(row.error),
      fatal: readCount(row.fatal),
    }),
  });
