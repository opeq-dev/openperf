import {
  buildInFilter,
  buildSessionTraceFilter,
  buildTimeBetween,
  joinPredicates,
  type Predicate,
} from "../platform/clickhouse";
import type { LogFilter } from "./types";

export const buildLogFilters = (filter: LogFilter): Predicate =>
  joinPredicates([
    buildTimeBetween("timestamp"),
    buildInFilter({ column: "environment", values: filter.environment }),
    buildInFilter({ column: "severity", values: filter.severity }),
    filter.message
      ? {
          sql: /^[\p{L}\p{N}]+$/u.test(filter.message)
            ? "hasAllTokens(body, {search:String})"
            : "hasAllTokens(body, {search:String}) AND positionCaseInsensitiveUTF8(body, {search:String}) > 0",
          parameters: { search: filter.message },
        }
      : null,
    filter.traceId
      ? { sql: "trace_id = {traceId:String}", parameters: { traceId: filter.traceId } }
      : null,
    filter.session
      ? buildSessionTraceFilter({
          projectIds: filter.session.projectIds,
          sessionId: filter.session.id,
        })
      : null,
    filter.errorGroup
      ? {
          sql: `trace_id IN (SELECT trace_id FROM error_events
            WHERE project_id = {errorProjectId:String} AND fingerprint = {errorFingerprint:String}
              AND trace_id != '' AND ${buildTimeBetween("timestamp").sql})`,
          parameters: {
            errorProjectId: filter.errorGroup.projectId,
            errorFingerprint: filter.errorGroup.fingerprint,
          },
        }
      : null,
  ]);
