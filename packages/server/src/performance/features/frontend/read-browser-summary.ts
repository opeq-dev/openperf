import { webVitalNames } from "@openperf/shared";

import {
  browserPagesHourly,
  buildRollupSource,
  readCount,
  readOptionalNumber,
} from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import { buildBrowserScope } from "./build-browser-scope";
import { buildVitalAggregates } from "./build-vital-aggregates";
import { pageLoadPercentile } from "./constants";
import { listVitalColumns } from "./list-vital-columns";
import { toVitalMetrics } from "./to-vital-metrics";

export const readBrowserSummary = async (scope: ReadScope) => {
  const source = buildRollupSource({
    rollup: browserPagesHourly,
    where: buildBrowserScope(scope),
    columns: ["page_views", "users_state", "page_load_state", ...listVitalColumns(webVitalNames)],
  });

  const [row] = await scope.read(
    `SELECT sum(page_views) AS page_views, uniqCombinedMerge(12)(users_state) AS users,
            ${pageLoadPercentile}, ${buildVitalAggregates(webVitalNames)}
       FROM (${source.sql})`,
    source.parameters,
  );

  return {
    pageViews: readCount(row?.page_views),
    users: readCount(row?.users),
    vitals: row ? toVitalMetrics(row) : {},
    pageLoadP75: readOptionalNumber(row?.page_load_p75),
  };
};
