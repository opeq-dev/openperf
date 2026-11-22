import type { QueueOptions } from "../postgres";

export const emailQueues = {
  send: "email-send",
} as const;

export const emailQueueOptions = {
  [emailQueues.send]: {
    retryLimit: 5,
    retryDelay: 30,
    retryBackoff: true,
    retryDelayMax: 600,
    expireInSeconds: 60,
  },
} satisfies Record<(typeof emailQueues)[keyof typeof emailQueues], QueueOptions>;
