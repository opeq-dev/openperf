import {
  buildGridQuery,
  buildRollupSource,
  dependencyHourly,
  NS_PER_MS,
  type Predicate,
  readCount,
  readIsoTime,
  readOptionalNumber,
  type ReadRows,
} from "../../../platform/clickhouse";
import type { DependencySeries } from "./dependency-series-schema";

interface ReadDependencySeriesParams {
  bucketSeconds: number;
  read: ReadRows;
  where: Predicate;
}

const statusClasses = ["status_2xx", "status_3xx", "status_4xx", "status_5xx"];

export const readDependencySeries = async ({
  read,
  where,
  bucketSeconds,
}: ReadDependencySeriesParams): Promise<DependencySeries> => {
  const source = buildRollupSource({
    rollup: dependencyHourly,
    where,
    columns: ["total", "failures", "duration_sum", "duration_state", ...statusClasses],
    bucketSeconds,
  });

  const rows = await read(
    buildGridQuery({
      sources: {
        stats: `SELECT bucket,
            sum(total) AS total,
            sum(duration_sum) / total / ${NS_PER_MS} AS avg_ms,
            quantileTDigestMerge(0.95)(duration_state) / ${NS_PER_MS} AS p95_ms,
            sum(failures) AS failed,
            ${statusClasses.map((column) => `sum(${column}) AS ${column}`).join(", ")}
          FROM (${source.sql})
          GROUP BY bucket`,
      },
      columns: [
        "stats.total",
        "stats.avg_ms",
        "stats.p95_ms",
        "stats.failed",
        ...statusClasses.map((column) => `stats.${column}`),
      ],
    }),
    { ...source.parameters, bucketSeconds },
  );

  return {
    bucketSeconds,
    buckets: rows.map((row) => ({
      timestamp: readIsoTime(row.timestamp),
      count: readCount(row.total),
      avg: readCount(row.total) > 0 ? readOptionalNumber(row.avg_ms) : null,
      p95: readCount(row.total) > 0 ? readOptionalNumber(row.p95_ms) : null,
      failed: readCount(row.failed),
      status2xx: readCount(row.status_2xx),
      status3xx: readCount(row.status_3xx),
      status4xx: readCount(row.status_4xx),
      status5xx: readCount(row.status_5xx),
    })),
  };
};
