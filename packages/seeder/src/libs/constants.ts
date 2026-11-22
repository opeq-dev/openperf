export const MINUTE_MS = 60_000;

export const HOUR_MS = 60 * MINUTE_MS;

export const DAY_MS = 24 * HOUR_MS;

export const STAGING_LEAD_MS = 15 * MINUTE_MS;

export const QUOTA_RETRY_MS = 5000;

export const QUOTA_RETRY_ATTEMPTS = 24;

export const SEMVER_EPOCH = new Date(2024, 0, 1);

export const ENVIRONMENT_WEIGHTS = [
  { weight: 85, value: "production" },
  { weight: 12, value: "staging" },
  { weight: 3, value: "development" },
];

export const seedPlatforms = ["all", "server", "browser"] as const;

export type SeedPlatform = (typeof seedPlatforms)[number];

export const seedSignals = ["errors", "logs", "traces"] as const;

export type SeedSignal = (typeof seedSignals)[number];
