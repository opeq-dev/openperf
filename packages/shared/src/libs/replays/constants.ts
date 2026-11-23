export const REPLAY_INGEST_PATH = "/v1/replays";

export const REPLAY_EVENT_TAGS = {
  breadcrumb: "breadcrumb",
  error: "error",
} as const;

export const REPLAY_MAX_SESSION_MS = 3_600_000;

export const REPLAY_ACTIVITY_GAP_MS = 5000;
