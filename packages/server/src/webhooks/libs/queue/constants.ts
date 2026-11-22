import type { QueueOptions } from "../../../platform/postgres";

export const webhookQueues = {
  deliver: "webhook-deliver",
  cleanup: "webhook-cleanup",
} as const;

export const DELIVERY_ATTEMPTS = 8;

export const webhookQueueOptions = {
  [webhookQueues.deliver]: {
    retryLimit: DELIVERY_ATTEMPTS,
    retryDelay: 30,
    retryBackoff: true,
    retryDelayMax: 3600,
    expireInSeconds: 60,
  },
  [webhookQueues.cleanup]: { policy: "singleton", retryLimit: 1, expireInSeconds: 600 },
} satisfies Record<(typeof webhookQueues)[keyof typeof webhookQueues], QueueOptions>;
