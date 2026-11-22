import type { ReadCache } from "../../../platform/clickhouse";
import { ERROR_GROUP_REGISTRY } from "../../constants";
import { toErrorGroupCacheTags } from "../../libs/cache";
import { buildErrorRegistryFilter, buildErrorStatsSource } from "../../libs/filters";
import type { ErrorGroupsFilter } from "../../types";

interface BuildErrorGroupsQueryParams {
  cache: ReadCache;
  filter: ErrorGroupsFilter;
  projectIds: readonly string[];
}

export const buildErrorGroupsQuery = ({
  cache,
  projectIds,
  filter,
}: BuildErrorGroupsQueryParams) => {
  if (projectIds.length === 0 || filter.release?.length === 0 || filter.since?.size === 0) {
    return null;
  }

  const window = cache.resolveWindow({ from: filter.from, to: filter.to, mode: "list" });
  const stats = buildErrorStatsSource({
    projectIds,
    environment: filter.environment,
    service: filter.service,
    release: filter.release,
    current: window,
  });
  const where = buildErrorRegistryFilter(filter);

  return {
    sql: `FROM (${stats.sql}) AS stats
     INNER JOIN (${ERROR_GROUP_REGISTRY}) AS registry USING (project_id, fingerprint)
     ${where.sql ? `WHERE ${where.sql}` : ""}`,
    parameters: { ...stats.parameters, ...where.parameters, projectIds },
    tags: toErrorGroupCacheTags(projectIds),
    window,
  };
};
