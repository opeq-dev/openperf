import {
  buildGridQuery,
  buildRollupSource,
  dependencyHourly,
  joinPredicates,
  readCount,
  readIsoTime,
} from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import { buildBrowserScope } from "./build-browser-scope";

export const readBrowserRequests = async (scope: ReadScope) => {
  const source = buildRollupSource({
    rollup: dependencyHourly,
    where: joinPredicates([
      buildBrowserScope(scope),
      { sql: "category = 'http' AND platform = 'browser'", parameters: {} },
    ]),
    columns: ["total", "failures"],
    bucketSeconds: scope.bucketSeconds,
  });

  const rows = await scope.read(
    buildGridQuery({
      sources: {
        stats: `SELECT bucket, sum(total) AS total, sum(failures) AS failures
          FROM (${source.sql})
          GROUP BY bucket`,
      },
      columns: ["coalesce(stats.total, 0) AS total", "coalesce(stats.failures, 0) AS failures"],
    }),
    { ...source.parameters, bucketSeconds: scope.bucketSeconds },
  );

  return rows.map((row) => ({
    timestamp: readIsoTime(row.timestamp),
    total: readCount(row.total),
    failures: readCount(row.failures),
  }));
};
