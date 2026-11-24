export const REPLAY_INGEST_PATH = "/v1/replays";

export const REPLAY_EVENT_TAGS = {
  breadcrumb: "breadcrumb",
  error: "error",
} as const;

export const REPLAY_MAX_SESSION_MS = 3_600_000;

export const REPLAY_ACTIVITY_GAP_MS = 5000;

export const REPLAY_SEGMENT_BATCH_BYTES: number = 4 * 1024 * 1024;

export const REPLAY_SEGMENT_BATCH_COUNT = 100;

export const REPLAY_LABEL_MAX_LENGTH = 256;

export const REPLAY_URL_MAX_LENGTH = 2048;
