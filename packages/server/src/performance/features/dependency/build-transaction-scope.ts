import { joinPredicates } from "../../../platform/clickhouse";
import type { TransactionScope } from "./types";

export const buildTransactionScope = (transaction: TransactionScope) => {
  return joinPredicates([
    {
      sql: "segment_transaction = {scopeTransaction:String}",
      parameters: { scopeTransaction: transaction.name },
    },
    transaction.platform
      ? {
          sql: "platform = {scopePlatform:String}",
          parameters: { scopePlatform: transaction.platform },
        }
      : null,
    transaction.op
      ? { sql: "segment_op = {scopeOp:String}", parameters: { scopeOp: transaction.op } }
      : null,
  ]);
};
