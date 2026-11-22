import { buildContainsPattern, buildInFilter, joinPredicates } from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";

export const buildErrorRegistryFilter = (
  filter: Pick<
    ErrorGroupsFilter,
    "handled" | "level" | "message" | "platform" | "since" | "status"
  >,
) => {
  return joinPredicates([
    buildInFilter({ column: "status", values: filter.status }),
    buildInFilter({ column: "level", values: filter.level }),
    buildInFilter({ column: "platform", values: filter.platform }),
    filter.handled?.length === 1
      ? { sql: "handled IN {handled:Array(String)}", parameters: { handled: filter.handled } }
      : null,
    filter.message
      ? {
          sql: "type ILIKE {search:String} OR message ILIKE {search:String} OR culprit ILIKE {search:String}",
          parameters: { search: buildContainsPattern(filter.message) },
        }
      : null,
    filter.since
      ? {
          sql: "first_seen >= parseDateTime64BestEffortOrNull(mapFromArrays({sinceProjects:Array(String)}, {sinceTimes:Array(String)})[project_id], 6, 'UTC')",
          parameters: {
            sinceProjects: [...filter.since.keys()],
            sinceTimes: [...filter.since.values()],
          },
        }
      : null,
  ]);
};
