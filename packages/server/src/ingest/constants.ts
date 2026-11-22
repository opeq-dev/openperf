import type { QueueOptions } from "../platform/postgres";

export const ingestQueues = {
  projectCleanup: "project-cleanup",
  demoProjectSeed: "demo-project-seed",
} as const;

export const ingestQueueOptions = {
  [ingestQueues.projectCleanup]: {
    retryLimit: 10,
    retryDelay: 30,
    retryBackoff: true,
    retryDelayMax: 3600,
    expireInSeconds: 900,
  },
  [ingestQueues.demoProjectSeed]: {
    retryLimit: 2,
    retryDelay: 5,
    expireInSeconds: 900,
    heartbeatSeconds: 60,
  },
} satisfies Record<(typeof ingestQueues)[keyof typeof ingestQueues], QueueOptions>;
