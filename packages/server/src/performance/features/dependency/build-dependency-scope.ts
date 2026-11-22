import {
  buildInFilter,
  buildProjectFilter,
  joinPredicates,
  type Predicate,
} from "../../../platform/clickhouse";
import { buildTransactionScope } from "./build-transaction-scope";
import type { TransactionScope } from "./types";

export interface BuildDependencyScopeParams {
  category: "db" | "http";
  environment: readonly string[] | undefined;
  predicates?: readonly (null | Predicate)[];
  projectIds: readonly string[];
  transaction?: TransactionScope | undefined;
}

export const buildDependencyScope = (params: BuildDependencyScopeParams) =>
  joinPredicates([
    buildProjectFilter(params.projectIds),
    { sql: "category = {category:String}", parameters: { category: params.category } },
    { sql: "platform = 'server'", parameters: {} },
    buildInFilter({ column: "environment", values: params.environment }),
    params.transaction ? buildTransactionScope(params.transaction) : null,
    ...(params.predicates ?? []),
  ]);
