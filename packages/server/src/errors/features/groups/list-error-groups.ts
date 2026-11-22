import { readCount, type TelemetryContext } from "../../../platform/clickhouse";
import { ERROR_GROUP_SORT_COLUMNS } from "../../constants";
import type { ErrorGroupsFilter } from "../../types";
import { buildErrorGroupsQuery } from "./build-error-groups-query";
import type { ErrorGroup } from "./error-group-schema";
import { toErrorGroup } from "./to-error-group";

interface ListErrorGroupsParams {
  context: TelemetryContext;
  filter: ErrorGroupsFilter;
  projectIds: readonly string[];
}

export const listErrorGroups = async ({
  context,
  projectIds,
  filter,
}: ListErrorGroupsParams): Promise<{ data: ErrorGroup[]; total: number }> => {
  const query = buildErrorGroupsQuery({ cache: context.cache, projectIds, filter });
  const order = filter.order === "asc" ? "ASC" : "DESC";

  if (!query) {
    return { data: [], total: 0 };
  }

  const rows = await context.cache.read({
    sql: `SELECT project_id, fingerprint, group_id, status, status_changed_at, first_seen,
       type, message, culprit, level, platform, handled,
       total, users, environments, services, last_seen,
       count() OVER () AS matched
     ${query.sql}
     ORDER BY ${ERROR_GROUP_SORT_COLUMNS[filter.sort]} ${order}, fingerprint ${order}, project_id ${order}
     LIMIT {limit:UInt32} OFFSET {offset:UInt32}`,
    parameters: { ...query.parameters, limit: filter.limit, offset: filter.offset },
    projectIds,
    tags: query.tags,
    window: query.window,
  });

  const totals =
    rows.length === 0 && filter.offset > 0
      ? await context.cache.read({
          sql: `SELECT count() AS matched ${query.sql}`,
          parameters: query.parameters,
          projectIds,
          tags: query.tags,
          window: query.window,
        })
      : rows;

  return {
    data: rows.map((row) => toErrorGroup(row)),
    total: readCount(totals[0]?.matched),
  };
};
