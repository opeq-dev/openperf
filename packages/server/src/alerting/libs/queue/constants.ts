import type { QueueOptions } from "../../../platform/postgres";

export const alertQueues = {
  issueSignals: "alert-issue-signals",
  evaluateTick: "alert-evaluate-tick",
  evaluateRule: "alert-evaluate-rule",
  deliver: "alert-deliver",
  sendTest: "alert-send-test",
  cleanup: "alert-cleanup",
} as const;

export const DELIVERY_ATTEMPTS = 5;

export const alertQueueOptions = {
  [alertQueues.issueSignals]: {
    retryLimit: 5,
    retryDelay: 5,
    retryBackoff: true,
    expireInSeconds: 120,
  },
  [alertQueues.evaluateTick]: { policy: "singleton", retryLimit: 0, expireInSeconds: 60 },
  [alertQueues.evaluateRule]: { policy: "stately", retryLimit: 1, expireInSeconds: 60 },
  [alertQueues.deliver]: {
    retryLimit: DELIVERY_ATTEMPTS,
    retryDelay: 10,
    retryBackoff: true,
    retryDelayMax: 600,
    expireInSeconds: 60,
  },
  [alertQueues.sendTest]: { retryLimit: 2, retryDelay: 5, expireInSeconds: 60 },
  [alertQueues.cleanup]: { policy: "singleton", retryLimit: 1, expireInSeconds: 600 },
} satisfies Record<(typeof alertQueues)[keyof typeof alertQueues], QueueOptions>;
