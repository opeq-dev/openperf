export const REPLAY_FLUSH_INTERVAL_MS = 5000;

export const REPLAY_BUFFER_WINDOW_MS = 60_000;

export const REPLAY_MAX_RESUME_DELAY_MS = 60_000;

export const REPLAY_STOP_STATUSES: ReadonlySet<number> = new Set([401, 403, 404]);

export const EVENT_TYPE_FULL_SNAPSHOT = 2;

export const EVENT_TYPE_INCREMENTAL = 3;

export const EVENT_TYPE_META = 4;

export const EVENT_TYPE_CUSTOM = 5;

export const SOURCE_MOUSE_INTERACTION = 2;

export const MOUSE_INTERACTION_CLICK = 2;

export const INTERACTION_SOURCES: ReadonlySet<unknown> = new Set([1, 2, 3, 5, 6, 12]);

export const MASK_SELECTOR = "[data-openperf-mask]";

export const BLOCK_SELECTOR = "[data-openperf-block]";

export const MEDIA_SELECTORS = [
  "img",
  "picture",
  "svg",
  "video",
  "audio",
  "canvas",
  "object",
  "embed",
] as const;
