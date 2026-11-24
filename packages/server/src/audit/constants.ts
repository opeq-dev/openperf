import type { QueueOptions } from "../platform/postgres";

export const AUDIT_EVENTS_TABLE = "audit_events";

export const AUDIT_RETENTION_FILTER = "occurred_at >= now64(3) - toIntervalDay(90)";

export const AUDIT_INSERT_RETRY = { attempts: 3, baseDelayMs: 200 };

export const AUDIT_INSERT_TIMEOUT_MS = 2500;

export const API_TOKEN_EXPIRY_CURSOR = "api_token_expiry";

export const auditQueues = {
  maintenance: "audit-maintenance",
  organizationPurge: "audit-organization-purge",
} as const;

export const auditQueueOptions = {
  [auditQueues.maintenance]: {
    policy: "singleton",
    retryLimit: 3,
    retryDelay: 300,
    retryBackoff: true,
    expireInSeconds: 1800,
  },
  [auditQueues.organizationPurge]: {
    retryLimit: 10,
    retryDelay: 30,
    retryBackoff: true,
    retryDelayMax: 3600,
    expireInSeconds: 900,
  },
} satisfies Record<(typeof auditQueues)[keyof typeof auditQueues], QueueOptions>;
