import {
  buildInFilter,
  buildProjectFilter,
  joinPredicates,
  type Predicate,
} from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";

export const buildServerScope = (scope: ReadScope): Predicate => {
  return joinPredicates([
    buildProjectFilter(scope.projectIds),
    { sql: "platform = 'server'", parameters: {} },
    buildInFilter({ column: "environment", values: scope.environment }),
  ]);
};
