export const KEY_VERSION = 3;
export const CLOSED_TTL_TIERS = [
  { maxAgeMs: 3_600_000, ttlMs: 600_000 },
  { maxAgeMs: 86_400_000, ttlMs: 3_600_000 },
] as const;
export const ARCHIVED_TTL_MS = 86_400_000;
export const LIST_TTL_TIERS = [
  { maxStepMs: 300_000, ttlMs: 60_000 },
  { maxStepMs: 1_800_000, ttlMs: 180_000 },
] as const;
export const LIST_MAX_TTL_MS = 300_000;

export const LIVE_THRESHOLD_MS = 60_000;
