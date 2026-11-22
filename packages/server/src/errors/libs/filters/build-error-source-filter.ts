import {
  buildInFilter,
  buildProjectFilter,
  buildReleaseRefFilter,
  joinPredicates,
} from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";

interface BuildErrorSourceFilterParams extends Pick<ErrorGroupsFilter, "environment" | "release"> {
  fingerprints?: readonly string[] | undefined;
  projectIds: readonly string[];
}

export const buildErrorSourceFilter = ({
  projectIds,
  fingerprints,
  environment,
  release,
}: BuildErrorSourceFilterParams) => {
  return joinPredicates([
    buildProjectFilter(projectIds),
    buildInFilter({ column: "fingerprint", values: fingerprints }),
    buildInFilter({ column: "environment", values: environment }),
    release ? buildReleaseRefFilter(release) : null,
  ]);
};
