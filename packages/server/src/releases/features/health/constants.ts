export const STATUS_MIN_TRANSACTIONS = 100;

export const REGRESSED_RATIO = 1.5;

export const DEGRADED_RATIO = 1.2;

export const MIN_FAILURE_RATE_INCREASE = 0.005;

export const MIN_ERRORS_PER_K_INCREASE = 1;

export const releaseStatuses = ["pending", "healthy", "degraded", "regressed"] as const;
