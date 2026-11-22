import type { QueueOptions } from "../platform/postgres";
import type { AlertTone, ConnectKind } from "./types";

export const connectKinds = [
  "oauth",
  "deep-link",
  "app-install",
] as const satisfies readonly ConnectKind[];

export const toneColors: Record<AlertTone, number> = {
  firing: 0xe5_48_4d,
  resolved: 0x30_a4_6c,
  info: 0x3e_63_dd,
};

export const HTTP_TIMEOUT_MS = 10_000;

export const DEFAULT_RETRY_AFTER_SECONDS = 30;

export const REPOSITORY_BATCH_SIZE = 500;

export const integrationQueues = {
  maintenance: "integration-maintenance",
  repositorySync: "repository-sync",
  webhookRegistration: "webhook-registration",
} as const;

export const integrationQueueOptions = {
  [integrationQueues.maintenance]: {
    policy: "singleton",
    retryLimit: 3,
    retryDelay: 300,
    retryBackoff: true,
    expireInSeconds: 600,
  },
  [integrationQueues.repositorySync]: {
    policy: "stately",
    retryLimit: 3,
    retryDelay: 30,
    retryBackoff: true,
    expireInSeconds: 300,
  },
  [integrationQueues.webhookRegistration]: {
    policy: "singleton",
    retryLimit: 5,
    retryDelay: 30,
    retryBackoff: true,
    expireInSeconds: 120,
  },
} satisfies Record<(typeof integrationQueues)[keyof typeof integrationQueues], QueueOptions>;
