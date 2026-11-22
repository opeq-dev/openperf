import { unique } from "radashi";

import { buildInFilter, buildReleaseRefFilter, joinPredicates } from "../../../platform/clickhouse";
import type { ReleaseScope } from "../../types";

export const buildReleaseScope = (scope: ReleaseScope) => ({
  ...joinPredicates([
    buildReleaseRefFilter(scope.refs),
    buildInFilter({ column: "environment", values: scope.environment }),
  ]),
  projectIds: unique(scope.refs.map((ref) => ref.projectId)),
});
