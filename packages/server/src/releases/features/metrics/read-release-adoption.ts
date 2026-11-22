import { group, listify } from "radashi";

import { readCount, type TelemetryContext } from "../../../platform/clickhouse";
import type { AdoptionPoint, ReleaseScope } from "../../types";
import { buildReleaseScope } from "./build-release-scope";
import { ADOPTION_HOURS } from "./constants";
import { readRecentRows } from "./read-recent-rows";
import { readReleaseKey } from "./read-release-key";

interface ReadReleaseAdoptionParams extends ReleaseScope {
  context: TelemetryContext;
}

export const readReleaseAdoption = async ({
  context,
  ...params
}: ReadReleaseAdoptionParams): Promise<Map<string, AdoptionPoint[]>> => {
  if (params.refs.length === 0) {
    return new Map();
  }

  const scope = buildReleaseScope(params);

  const rows = await readRecentRows({
    context,
    projectIds: scope.projectIds,
    sql: `SELECT project_id, version, toUnixTimestamp(hour) * 1000 AS hour_ms,
       countMerge(cnt_state) AS transactions
     FROM release_transactions_hourly WHERE ${scope.sql}
     GROUP BY project_id, version, hour
     ORDER BY project_id, version, hour
     LIMIT {adoptionHours:UInt32} BY project_id, version`,
    parameters: { ...scope.parameters, adoptionHours: ADOPTION_HOURS },
  });

  return new Map(
    listify(
      group(rows, (row) => readReleaseKey(row)),
      (key, points = []) => [
        key,
        points.map((row) => ({
          hourMs: readCount(row.hour_ms),
          transactions: readCount(row.transactions),
        })),
      ],
    ),
  );
};
