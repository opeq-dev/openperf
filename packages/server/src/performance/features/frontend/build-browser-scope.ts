import {
  buildInFilter,
  buildProjectFilter,
  joinPredicates,
  type Predicate,
} from "../../../platform/clickhouse";
import type { BrowserScope } from "./types";

interface BuildBrowserScopeParams extends Pick<BrowserScope, "environment" | "projectIds"> {}

export const buildBrowserScope = (scope: BuildBrowserScopeParams): Predicate => {
  return joinPredicates([
    buildProjectFilter(scope.projectIds),
    buildInFilter({ column: "environment", values: scope.environment }),
  ]);
};
