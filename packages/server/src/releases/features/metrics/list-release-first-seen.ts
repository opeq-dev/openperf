import { mapify } from "radashi";

import { readIsoTime, type TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseMetrics, ReleaseScope } from "../../types";
import { buildReleaseScope } from "./build-release-scope";
import { readRecentRows } from "./read-recent-rows";
import { readReleaseKey } from "./read-release-key";

interface ListReleaseFirstSeenParams extends ReleaseScope {
  context: TelemetryContext;
}

export const listReleaseFirstSeen = async ({
  context,
  ...params
}: ListReleaseFirstSeenParams): Promise<Map<string, Pick<ReleaseMetrics, "firstSeenAt">>> => {
  if (params.refs.length === 0) {
    return new Map();
  }

  const scope = buildReleaseScope(params);

  const rows = await readRecentRows({
    context,
    projectIds: scope.projectIds,
    sql: `SELECT project_id, version, min(first_seen) AS first_seen
     FROM (
       SELECT project_id, version, first_seen FROM release_errors_hourly WHERE ${scope.sql}
       UNION ALL
       SELECT project_id, version, first_seen FROM release_transactions_hourly WHERE ${scope.sql}
     )
     GROUP BY project_id, version`,
    parameters: scope.parameters,
  });

  return mapify(
    rows,
    (row) => readReleaseKey(row),
    (row) => ({ firstSeenAt: readIsoTime(row.first_seen) }),
  );
};
