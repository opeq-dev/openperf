import type { QueueOptions } from "../platform/postgres";

export const REPLAY_SEGMENTS_TABLE = "replay_segments";

export const REPLAY_PREFIX = "replays";

export const REPLAY_RETENTION_DAYS = 30;

export const REPLAY_CLEANUP_LOOKBACK_DAYS = 7;

export const replayQueues = { cleanup: "replay-cleanup" } as const;

export const replayQueueOptions = {
  [replayQueues.cleanup]: { policy: "singleton", retryLimit: 1, expireInSeconds: 1800 },
} satisfies Record<(typeof replayQueues)[keyof typeof replayQueues], QueueOptions>;

export const REPLAY_HEADER_MAX_BYTES = 8192;

export const REPLAY_SEGMENT_MAX_BYTES = 32 * 1024 * 1024;

export const REPLAY_MAX_SEGMENT = 2000;

export const REPLAY_MAX_PAST_MS = 86_400_000;

export const REPLAY_MAX_FUTURE_MS = 600_000;

export const REPLAY_MAX_SEGMENT_SPAN_MS = 600_000;

export const REPLAY_SEGMENT_BATCH_LIMIT = 200;

export const REPLAY_ERROR_LIMIT = 100;

export const REPLAY_LOG_LIMIT = 200;

export const REPLAY_ERROR_MARGIN_MS = 60_000;

export const REPLAY_FIELD_COLUMNS = `tupleElement(entry_fields, 1) AS url,
  tupleElement(entry_fields, 2) AS environment,
  tupleElement(entry_fields, 3) AS version,
  tupleElement(entry_fields, 4) AS browser_name,
  tupleElement(entry_fields, 5) AS browser_version,
  tupleElement(entry_fields, 6) AS os_name,
  tupleElement(entry_fields, 7) AS viewport_width,
  tupleElement(entry_fields, 8) AS viewport_height,
  tupleElement(user_fields, 1) AS user_id,
  tupleElement(user_fields, 2) AS user_name,
  tupleElement(user_fields, 3) AS user_email,
  tupleElement(user_fields, 4) AS user_avatar,
  tupleElement(user_fields, 5) AS user_url`;
