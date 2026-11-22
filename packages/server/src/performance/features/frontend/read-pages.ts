import type { WebVitalName } from "@openperf/shared";

import {
  browserPagesHourly,
  buildRollupSource,
  readCount,
  readIsoTime,
  readText,
} from "../../../platform/clickhouse";
import { buildBrowserScope } from "./build-browser-scope";
import { buildVitalAggregates } from "./build-vital-aggregates";
import { listVitalColumns } from "./list-vital-columns";
import { toVitalMetrics } from "./to-vital-metrics";
import type { BrowserScope, WebVitalPage } from "./types";

interface ReadPagesParams {
  limit: number;
  scope: BrowserScope;
  vitals: readonly WebVitalName[];
}

export const readPages = async (params: ReadPagesParams) => {
  const source = buildRollupSource({
    rollup: browserPagesHourly,
    where: buildBrowserScope(params.scope),
    columns: ["transaction", "page_views", "last_seen", ...listVitalColumns(params.vitals)],
  });

  const rows = await params.scope.read(
    `SELECT transaction, sum(page_views) AS page_views, ${buildVitalAggregates(params.vitals)},
            max(last_seen) AS last_seen
     FROM (${source.sql})
     GROUP BY transaction
     ORDER BY page_views DESC, transaction ASC
     LIMIT {limit:UInt64}`,
    { ...source.parameters, limit: params.limit },
  );

  return rows.map((row): WebVitalPage => ({
    transaction: readText(row.transaction),
    pageViews: readCount(row.page_views),
    lastSeenAt: readIsoTime(row.last_seen),
    vitals: toVitalMetrics(row),
  }));
};
