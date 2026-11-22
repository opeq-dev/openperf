import { webVitalNames } from "@openperf/shared";

import {
  browserPagesHourly,
  buildGridQuery,
  buildRollupSource,
  readCount,
  readIsoTime,
  readOptionalNumber,
} from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import { buildBrowserScope } from "./build-browser-scope";
import { buildVitalP75Columns } from "./build-vital-p75-columns";
import { pageLoadPercentile } from "./constants";

export const readBrowserSeries = async (scope: ReadScope) => {
  const source = buildRollupSource({
    rollup: browserPagesHourly,
    where: buildBrowserScope(scope),
    columns: ["users_state", "page_load_state", ...webVitalNames.map((name) => `${name}_state`)],
    bucketSeconds: scope.bucketSeconds,
  });

  const rows = await scope.read(
    buildGridQuery({
      sources: {
        stats: `SELECT bucket,
            uniqCombinedMerge(12)(users_state) AS users,
            ${pageLoadPercentile},
            ${buildVitalP75Columns(webVitalNames)}
          FROM (${source.sql})
          GROUP BY bucket`,
      },
      columns: [
        "coalesce(stats.users, 0) AS users",
        "stats.page_load_p75",
        ...webVitalNames.map((name) => `stats.${name}_p75`),
      ],
      joinUseNulls: true,
    }),
    { ...source.parameters, bucketSeconds: scope.bucketSeconds },
  );

  return rows.map((row) => ({
    timestamp: readIsoTime(row.timestamp),
    users: readCount(row.users),
    pageLoadP75: readOptionalNumber(row.page_load_p75),
    vitals: Object.fromEntries(
      webVitalNames.flatMap((name) => {
        const p75 = readOptionalNumber(row[`${name}_p75`]);
        return p75 === null ? [] : [[name, { p75 }] as const];
      }),
    ),
  }));
};
