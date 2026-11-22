import {
  buildGridQuery,
  buildRollupSource,
  NS_PER_MS,
  readCount,
  readIsoTime,
  transactionStatsHourly,
} from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import { buildServerScope } from "./build-server-scope";

const counters = ["total", "failures", "satisfied", "tolerating"] as const;

export const readServerSeries = async (scope: ReadScope) => {
  const source = buildRollupSource({
    rollup: transactionStatsHourly,
    where: buildServerScope(scope),
    columns: [...counters, "duration_state"],
    bucketSeconds: scope.bucketSeconds,
  });

  const rows = await scope.read(
    buildGridQuery({
      sources: {
        stats: `SELECT bucket,
            ${counters.map((column) => `sum(${column}) AS ${column}`).join(",\n            ")},
            quantilesTDigestMerge(0.5, 0.75, 0.95, 0.99)(duration_state) AS duration_quantiles
          FROM (${source.sql})
          GROUP BY bucket`,
      },
      columns: [
        ...counters.map((column) => `coalesce(stats.${column}, 0) AS ${column}`),
        `stats.duration_quantiles[3] / ${NS_PER_MS} AS p95`,
      ],
    }),
    { ...source.parameters, bucketSeconds: scope.bucketSeconds },
  );

  return rows.map((row) => ({
    timestamp: readIsoTime(row.timestamp),
    total: readCount(row.total),
    failures: readCount(row.failures),
    satisfied: readCount(row.satisfied),
    tolerating: readCount(row.tolerating),
    p95: readCount(row.total) > 0 ? Number(row.p95) : null,
  }));
};
