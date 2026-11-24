import { findErrorGroupIds, getGroupKey, listSessionErrors } from "../errors";
import { listSessionLogs } from "../logs";
import {
  buildProjectFilter,
  readCount,
  readIsoTime,
  type TelemetryContext,
  TelemetryError,
} from "../platform/clickhouse";
import type { Database } from "../platform/postgres";
import {
  REPLAY_ERROR_LIMIT,
  REPLAY_ERROR_MARGIN_MS,
  REPLAY_FIELD_COLUMNS,
  REPLAY_LOG_LIMIT,
  REPLAY_MAX_SEGMENT,
} from "./constants";
import { getReplayRetentionStart } from "./get-replay-retention-start";
import type { ReplayDetail } from "./replay-detail-schema";
import { toReplaySummary } from "./to-replay-summary";

interface FindReplayParams {
  context: TelemetryContext;
  database: Database;
  nowMs: number;
  projectIds: readonly string[];
  sessionId: string;
}

export const findReplay = async ({
  context,
  database,
  nowMs,
  projectIds,
  sessionId,
}: FindReplayParams): Promise<ReplayDetail> => {
  const scope = buildProjectFilter(projectIds);
  const parameters = {
    ...scope.parameters,
    retainedFrom: getReplayRetentionStart(nowMs),
    sessionId,
  };
  const [[summary], segments] =
    projectIds.length > 0
      ? await Promise.all([
          context.clickhouse.read(
            `WITH grouped AS (
               SELECT project_id, session_id,
                 min(started_at) AS first_start,
                 max(ended_at) AS last_end,
                 count() AS segment_count,
                 sum(clicks) AS click_count,
                 sum(errors) AS error_count,
                 sum(active_ms) AS active_time_ms,
                 argMin(
                   tuple(url, environment, version, browser_name, browser_version, os_name,
                     viewport_width, viewport_height),
                   segment
                 ) AS entry_fields,
                 argMax(
                   tuple(user_id, user_name, user_email, user_avatar, user_url),
                   if(user_id != '' OR user_name != '' OR user_email != '', segment + 1, 0)
                 ) AS user_fields
               FROM replay_segments
               WHERE ${scope.sql} AND session_id = {sessionId:String}
               GROUP BY project_id, session_id
             )
             SELECT project_id, session_id, first_start AS started_at, last_end AS ended_at,
               segment_count, click_count, error_count, active_time_ms, ${REPLAY_FIELD_COLUMNS}
             FROM grouped
             WHERE first_start >= parseDateTime64BestEffort({retainedFrom:String}, 3, 'UTC')
             ORDER BY first_start
             LIMIT 1`,
            parameters,
          ),
          context.clickhouse.read(
            `SELECT segment, started_at, ended_at, size_bytes
             FROM replay_segments
             WHERE ${scope.sql} AND session_id = {sessionId:String}
             ORDER BY segment, size_bytes DESC
             LIMIT 1 BY segment
             LIMIT {limit:UInt64}`,
            { ...parameters, limit: REPLAY_MAX_SEGMENT + 1 },
          ),
        ])
      : [[], []];

  if (!summary) {
    throw new TelemetryError("not_found", "REPLAY_NOT_FOUND", "Replay not found");
  }

  const replay = toReplaySummary(summary);
  const range = {
    from: new Date(Date.parse(replay.startedAt) - REPLAY_ERROR_MARGIN_MS).toISOString(),
    to: new Date(Date.parse(replay.endedAt) + REPLAY_ERROR_MARGIN_MS).toISOString(),
  };
  const [errors, logs] = await Promise.all([
    listSessionErrors({ context, limit: REPLAY_ERROR_LIMIT, projectIds, range, sessionId }),
    listSessionLogs({ context, limit: REPLAY_LOG_LIMIT, projectIds, range, sessionId }),
  ]);
  const groupIds = await findErrorGroupIds({
    database,
    projectIds,
    fingerprints: errors.map((error) => error.fingerprint),
  });

  return {
    ...replay,
    errors: errors.map((error) => {
      return Object.assign(error, {
        groupId: groupIds.get(getGroupKey(error.projectId, error.fingerprint)) ?? null,
      });
    }),
    logs,
    segments: segments.map((row) => ({
      segment: readCount(row.segment),
      startedAt: readIsoTime(row.started_at),
      endedAt: readIsoTime(row.ended_at),
      sizeBytes: readCount(row.size_bytes),
    })),
  };
};
