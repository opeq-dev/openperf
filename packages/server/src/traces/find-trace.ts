import { sift } from "radashi";

import { findErrorGroupIds, getGroupKey, listTraceErrors } from "../errors";
import { listTraceLogs } from "../logs";
import {
  buildProjectFilter,
  readCount,
  readText,
  readTextList,
  type TelemetryContext,
  TelemetryError,
} from "../platform/clickhouse";
import type { Database } from "../platform/postgres";
import { listSpans } from "./list-spans";
import type { TraceDetail } from "./trace-detail-schema";

interface FindTraceParams {
  context: TelemetryContext;
  database: Database;
  errorLimit: number;
  logLimit: number;
  projectIds: readonly string[];
  spanLimit: number;
  traceId: string;
}

export const findTrace = async ({
  context,
  database,
  projectIds,
  traceId,
  spanLimit,
  logLimit,
  errorLimit,
}: FindTraceParams): Promise<TraceDetail> => {
  const scope = buildProjectFilter(projectIds);
  const [bounds] =
    projectIds.length > 0
      ? await context.clickhouse.read(
          `SELECT count() AS days, min(first_seen) AS first_seen, max(last_seen) AS last_seen,
             groupUniqArray(project_id) AS project_ids
           FROM trace_index
           WHERE ${scope.sql} AND trace_id = {traceId:String}`,
          { ...scope.parameters, traceId },
        )
      : [];

  if (!bounds || readCount(bounds.days) === 0) {
    throw new TelemetryError("not_found", "TRACE_NOT_FOUND", "Trace not found");
  }

  const range = { from: readText(bounds.first_seen), to: readText(bounds.last_seen) };
  const [spans, logs, errors] = await Promise.all([
    listSpans({ context, projectIds, range, traceId, limit: spanLimit }),
    listTraceLogs({ context, projectIds, range, traceId, limit: logLimit }),
    listTraceErrors({ context, projectIds, range, traceId, limit: errorLimit }),
  ]);

  const moments = sift([
    spans.first,
    spans.last,
    logs.first,
    logs.last,
    errors.first,
    errors.last,
  ]).map((moment) => Date.parse(moment));

  if (moments.length === 0) {
    throw new TelemetryError("not_found", "TRACE_NOT_FOUND", "Trace not found");
  }

  const groupIds = await findErrorGroupIds({
    database,
    projectIds,
    fingerprints: errors.errors.map((error) => error.fingerprint),
  });

  const startTime = Math.min(...moments);
  const endTime = Math.max(...moments);

  return {
    traceId,
    projectIds: readTextList(bounds.project_ids),
    startTime: new Date(startTime).toISOString(),
    endTime: new Date(endTime).toISOString(),
    durationMs: endTime - startTime,
    spanCount: spans.total,
    errorCount: errors.total,
    spans: spans.spans,
    logs: logs.logs,
    logCount: logs.total,
    errors: errors.errors.map((error) =>
      Object.assign(error, {
        groupId: groupIds.get(getGroupKey(error.projectId, error.fingerprint)) ?? null,
      }),
    ),
  };
};
