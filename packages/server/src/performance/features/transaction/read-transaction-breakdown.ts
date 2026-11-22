import {
  buildInFilter,
  buildProjectFilter,
  buildRollupSource,
  joinPredicates,
  spanOpsHourly,
} from "../../../platform/clickhouse";
import type { ReadRows } from "../../../platform/clickhouse";
import { buildTransactionScope, opBreakdownColumns } from "../dependency";
import { toOpBreakdown } from "./to-op-breakdown";

interface ReadTransactionBreakdownParams {
  environment?: readonly string[] | undefined;
  limit: number;
  op?: string | undefined;
  platform?: string | undefined;
  projectIds: readonly string[];
  read: ReadRows;
  transaction: string;
}

export const readTransactionBreakdown = async (params: ReadTransactionBreakdownParams) => {
  const source = buildRollupSource({
    rollup: spanOpsHourly,
    where: joinPredicates([
      buildProjectFilter(params.projectIds),
      buildTransactionScope({ name: params.transaction, op: params.op, platform: params.platform }),
      buildInFilter({ column: "environment", values: params.environment }),
    ]),
    columns: ["op", "total", "duration_sum", "duration_state"],
  });

  const rows = await params.read(
    `SELECT ${opBreakdownColumns}
     FROM (${source.sql})
     GROUP BY op
     ORDER BY time_spent_ms DESC
     LIMIT {limit:UInt32}`,
    { ...source.parameters, limit: params.limit },
  );

  return rows.map((row) => toOpBreakdown(row));
};
