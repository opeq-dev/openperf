import { mapify } from "radashi";

import type { TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseMetrics, ReleaseScope } from "../../types";
import { buildReleaseScope } from "./build-release-scope";
import { ERROR_COLUMNS, TRANSACTION_COLUMNS } from "./constants";
import { getReleaseKey } from "./get-release-key";
import { readRecentRows } from "./read-recent-rows";
import { readReleaseKey } from "./read-release-key";
import { toReleaseMetrics } from "./to-release-metrics";

interface ReadReleaseMetricsParams extends ReleaseScope {
  context: TelemetryContext;
}

export const readReleaseMetrics = async ({
  context,
  ...params
}: ReadReleaseMetricsParams): Promise<Map<string, ReleaseMetrics>> => {
  if (params.refs.length === 0) {
    return new Map();
  }

  const scope = buildReleaseScope(params);

  const [errorRows, transactionRows] = await Promise.all([
    readRecentRows({
      context,
      projectIds: scope.projectIds,
      sql: `SELECT project_id, version, ${ERROR_COLUMNS}
       FROM release_errors_hourly WHERE ${scope.sql}
       GROUP BY project_id, version`,
      parameters: scope.parameters,
    }),
    readRecentRows({
      context,
      projectIds: scope.projectIds,
      sql: `SELECT project_id, version, ${TRANSACTION_COLUMNS}
       FROM release_transactions_hourly WHERE ${scope.sql}
       GROUP BY project_id, version`,
      parameters: scope.parameters,
    }),
  ]);

  const errors = mapify(errorRows, (row) => readReleaseKey(row));
  const transactions = mapify(transactionRows, (row) => readReleaseKey(row));

  return mapify(
    params.refs,
    (ref) => getReleaseKey(ref),
    (ref) =>
      toReleaseMetrics({
        errors: errors.get(getReleaseKey(ref)),
        transactions: transactions.get(getReleaseKey(ref)),
      }),
  );
};
