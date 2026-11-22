import {
  buildContainsPattern,
  buildProjectFilter,
  buildReleaseRefFilter,
  buildTimeBetween,
  joinPredicates,
} from "../platform/clickhouse";
import type { TraceFilter } from "./types";

interface BuildTraceFiltersParams {
  filter: TraceFilter;
  projectIds: readonly string[];
}

const buildSpanScope = ({ projectIds, filter }: BuildTraceFiltersParams) => {
  return joinPredicates([
    buildProjectFilter(projectIds),
    buildTimeBetween("start_time"),
    filter.attributes?.length ? null : { sql: "is_transaction", parameters: {} },
    filter.releaseRefs ? buildReleaseRefFilter(filter.releaseRefs) : null,
    filter.statusCode?.length
      ? {
          sql: "http_status_code IN {statusCodes:Array(UInt16)}",
          parameters: { statusCodes: filter.statusCode },
        }
      : null,
    ...(filter.attributes ?? []).map((attribute, index) => ({
      sql: `if(attributes[{spanAttributeKey${index}:String}] != '', attributes[{spanAttributeKey${index}:String}], resource_attributes[{spanAttributeKey${index}:String}]) = {spanAttributeValue${index}:String}`,
      parameters: {
        [`spanAttributeKey${index}`]: attribute.key,
        [`spanAttributeValue${index}`]: attribute.value,
      },
    })),
  ]);
};

export const buildTraceFilters = ({ projectIds, filter }: BuildTraceFiltersParams) => {
  const spans =
    filter.releaseRefs || filter.statusCode?.length || filter.attributes?.length
      ? buildSpanScope({ projectIds, filter })
      : null;
  const search = filter.name ? buildContainsPattern(filter.name) : undefined;

  return {
    rows: joinPredicates([
      buildProjectFilter(projectIds),
      spans
        ? {
            sql: `trace_id IN (SELECT trace_id FROM spans WHERE ${spans.sql})`,
            parameters: spans.parameters,
          }
        : null,
    ]),
    traces: joinPredicates([
      buildTimeBetween("first_start"),
      filter.environment?.length
        ? {
            sql: "hasAny(environments, {environment:Array(String)})",
            parameters: { environment: filter.environment },
          }
        : null,
      filter.platform?.length
        ? {
            sql: "hasAny(platforms, {platform:Array(String)})",
            parameters: { platform: filter.platform },
          }
        : null,
      filter.projectIds?.length
        ? {
            sql: "hasAny(project_ids, {selectedProjectIds:Array(String)})",
            parameters: { selectedProjectIds: filter.projectIds },
          }
        : null,
      filter.errorsOnly ? { sql: "error_count > 0", parameters: {} } : null,
      search
        ? {
            sql: "arrayExists((name) -> name ILIKE {search:String}, names)",
            parameters: { search },
          }
        : null,
      filter.minDurationMs === undefined
        ? null
        : {
            sql: "toUnixTimestamp64Micro(last_end) - toUnixTimestamp64Micro(first_start) >= {minDurationUs:UInt64}",
            parameters: { minDurationUs: Math.round(filter.minDurationMs * 1000) },
          },
    ]),
    columns: [
      "min(first_start) AS first_start",
      ...(filter.minDurationMs === undefined ? [] : ["max(last_end) AS last_end"]),
      ...(filter.errorsOnly ? ["sum(error_count) AS error_count"] : []),
      ...(filter.environment?.length ? ["groupUniqArrayArray(environments) AS environments"] : []),
      ...(filter.platform?.length ? ["groupUniqArrayArray(platforms) AS platforms"] : []),
      ...(filter.projectIds?.length ? ["groupUniqArray(project_id) AS project_ids"] : []),
      ...(search ? ["groupUniqArrayArray(names) AS names"] : []),
    ],
  };
};
