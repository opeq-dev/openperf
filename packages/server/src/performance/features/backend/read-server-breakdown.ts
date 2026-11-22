import { buildRollupSource, spanOpsHourly } from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import { opBreakdownColumns } from "../dependency";
import { toOpBreakdown } from "../transaction";
import { buildServerScope } from "./build-server-scope";

export const readServerBreakdown = async (scope: ReadScope) => {
  const source = buildRollupSource({
    rollup: spanOpsHourly,
    where: buildServerScope(scope),
    columns: ["op", "total", "duration_sum", "duration_state"],
  });

  const rows = await scope.read(
    `SELECT ${opBreakdownColumns}
       FROM (${source.sql})
       GROUP BY op
       ORDER BY time_spent_ms DESC`,
    source.parameters,
  );

  return rows.map((row) => toOpBreakdown(row));
};
