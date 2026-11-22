import {
  buildRollupSource,
  dependencyCallersHourly,
  dependencyHourly,
} from "../../../platform/clickhouse";
import { buildDependencyScope, type BuildDependencyScopeParams } from "./build-dependency-scope";

interface BuildDependencySourceParams extends BuildDependencyScopeParams {
  columns: readonly string[];
}

export const buildDependencySource = ({ columns, ...scope }: BuildDependencySourceParams) => {
  return buildRollupSource({
    rollup: scope.transaction ? dependencyCallersHourly : dependencyHourly,
    where: buildDependencyScope(scope),
    columns,
  });
};
