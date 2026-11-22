import type { TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseMetrics, ReleaseScope } from "../../types";
import { buildReleaseScope } from "./build-release-scope";
import { ERROR_COLUMNS, TRANSACTION_COLUMNS } from "./constants";
import { readRecentRows } from "./read-recent-rows";
import { toReleaseMetrics } from "./to-release-metrics";

interface ReadReleaseTotalsParams extends ReleaseScope {
  context: TelemetryContext;
}

export const readReleaseTotals = async ({
  context,
  ...params
}: ReadReleaseTotalsParams): Promise<ReleaseMetrics> => {
  if (params.refs.length === 0) {
    return toReleaseMetrics({ errors: undefined, transactions: undefined });
  }

  const scope = buildReleaseScope(params);

  const [errorRows, transactionRows] = await Promise.all([
    readRecentRows({
      context,
      projectIds: scope.projectIds,
      sql: `SELECT ${ERROR_COLUMNS} FROM release_errors_hourly WHERE ${scope.sql}`,
      parameters: scope.parameters,
    }),
    readRecentRows({
      context,
      projectIds: scope.projectIds,
      sql: `SELECT ${TRANSACTION_COLUMNS} FROM release_transactions_hourly WHERE ${scope.sql}`,
      parameters: scope.parameters,
    }),
  ]);

  return toReleaseMetrics({ errors: errorRows[0], transactions: transactionRows[0] });
};
