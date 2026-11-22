import {
  buildInFilter,
  buildProjectFilter,
  buildReleaseRefFilter,
  joinPredicates,
} from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";

interface BuildErrorSourceFilterParams extends Pick<
  ErrorGroupsFilter,
  "environment" | "release" | "service"
> {
  fingerprints?: readonly string[] | undefined;
  projectIds: readonly string[];
}

export const buildErrorSourceFilter = ({
  projectIds,
  fingerprints,
  environment,
  service,
  release,
}: BuildErrorSourceFilterParams) => {
  return joinPredicates([
    buildProjectFilter(projectIds),
    buildInFilter({ column: "fingerprint", values: fingerprints }),
    buildInFilter({ column: "environment", values: environment }),
    buildInFilter({ column: "service_name", values: service }),
    release ? buildReleaseRefFilter(release) : null,
  ]);
};
