import { readCount, readIsoTime, readText, type Row } from "../platform/clickhouse";
import type { ReplaySummary } from "./replay-summary-schema";

export const toReplaySummary = (row: Row): ReplaySummary => {
  const startedAt = readIsoTime(row.started_at);
  const endedAt = readIsoTime(row.ended_at);
  const user = {
    id: readText(row.user_id),
    name: readText(row.user_name),
    email: readText(row.user_email),
    avatar: readText(row.user_avatar),
    url: readText(row.user_url),
  };

  return {
    projectId: readText(row.project_id),
    sessionId: readText(row.session_id),
    startedAt,
    endedAt,
    durationMs: Date.parse(endedAt) - Date.parse(startedAt),
    activeMs: readCount(row.active_time_ms),
    clickCount: readCount(row.click_count),
    errorCount: readCount(row.error_count),
    segmentCount: readCount(row.segment_count),
    url: readText(row.url),
    environment: readText(row.environment),
    release: readText(row.version),
    browserName: readText(row.browser_name),
    browserVersion: readText(row.browser_version),
    osName: readText(row.os_name),
    viewport: { width: readCount(row.viewport_width), height: readCount(row.viewport_height) },
    user: user.id || user.name || user.email ? user : null,
  };
};
