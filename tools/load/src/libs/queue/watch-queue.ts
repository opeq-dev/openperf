import { QUEUE_POLL_MS } from "../../constants";
import type { QueueSource } from "../../types";
import { readQueueStats } from "./read-queue-stats";

export const watchQueue = (source: QueueSource) => {
  const peak = { pending: 0, lagMs: 0 };

  const timer = setInterval(() => {
    void readQueueStats(source).then(
      (stats) => {
        peak.pending = Math.max(peak.pending, stats.pending);
        peak.lagMs = Math.max(peak.lagMs, stats.lagMs);
      },
      () => undefined,
    );
  }, QUEUE_POLL_MS);

  return () => {
    clearInterval(timer);
    return peak;
  };
};
