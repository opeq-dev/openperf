export const FRAME_HEADER_BYTES = 36;

export const FRAME_BUFFER_BYTES = 65_536;

export const FRAME_BUFFER_IDLE_BYTES = 1_048_576;

export const FRAME_BUFFER_KEEP_BYTES = 16_777_216;

export const SEGMENT_SUFFIX = ".seg";

export const CURSOR_FILE = "cursor.json";

export const DEAD_DIRECTORY = "dead";

export const BACKLOG_REFRESH_MS = 1000;

export const LANE_DISCOVERY_MS = 1000;

export const RECENT_KEYS_LIMIT = 1_048_576;

export const LOCK_FILE = "lock";

export const LOCK_WAIT_MS = 10_000;

export const JOURNAL_SEGMENT_BYTES = 67_108_864;

export const REQUEST_MAX_BYTES = 33_554_432;

export const EXPORT_MIN_BYTES = 4_194_304;

export const EXPORT_MAX_BYTES = 33_554_432;

export const EXPORT_LINGER_MS = 500;

export const DRAIN_IDLE_MS = 50;

export const OUTAGE_BACKOFF_MS = 1000;

export const OUTAGE_MAX_BACKOFF_MS = 30_000;

export const RETRY_BACKOFF_MS = 5000;

export const RETRY_MAX_BACKOFF_MS = 300_000;

export const DEAD_LETTER_AFTER_MS = 86_400_000;

export const DEAD_LETTER_LIMIT = 10_000;

export const ERROR_QUEUE_LIMIT = 10_000;

export const ERROR_MEMORY_LIMIT_RATIO = 0.8;
