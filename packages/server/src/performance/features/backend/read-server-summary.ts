import type { ReadScope } from "../../types";
import { buildTransactionSource, rollupSummaryAggregates, toDurationStats } from "../transaction";
import { buildServerScope } from "./build-server-scope";

export const readServerSummary = async (scope: ReadScope) => {
  const source = buildTransactionSource(buildServerScope(scope));

  const rows = await scope.read(
    `SELECT ${rollupSummaryAggregates} FROM (${source.sql})`,
    source.parameters,
  );

  return toDurationStats(rows[0], scope.windowMinutes);
};
