import type { QueueOptions } from "../../../platform/postgres";

export const errorQueues = {
  syncGroups: "sync-error-groups",
} as const;

export const errorQueueOptions = {
  [errorQueues.syncGroups]: { policy: "singleton", retryLimit: 0, expireInSeconds: 120 },
} satisfies Record<(typeof errorQueues)[keyof typeof errorQueues], QueueOptions>;
