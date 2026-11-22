import type { Predicate } from "../../../platform/clickhouse";
import { buildRollupSource, transactionsHourly } from "../../../platform/clickhouse";
import { transactionSummaryColumns } from "./constants";

export const buildTransactionSource = (where: Predicate, columns: readonly string[] = []) => {
  return buildRollupSource({
    rollup: transactionsHourly,
    where,
    columns: [...columns, ...transactionSummaryColumns],
  });
};
