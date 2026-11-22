import { LRUCache } from "lru-cache";

import { logger } from "../../../platform/logging";
import type { errorGroup } from "../../../platform/postgres";
import { KNOWN_GROUPS_LIMIT } from "../../constants";
import type { ErrorObservation, FoldErrorGroups } from "../../types";
import { getGroupKey } from "./get-group-key";

const log = logger.child({ module: "error-group-fold" });

export class ThrottledGroupFold {
  private readonly known: LRUCache<string, typeof errorGroup.$inferSelect>;
  private pending = new Map<string, ErrorObservation>();
  private flushing: Promise<void> = Promise.resolve();
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(
    private readonly params: {
      flushMs: number;
      fold: FoldErrorGroups;
    },
  ) {
    this.known = new LRUCache({
      max: KNOWN_GROUPS_LIMIT,
      ttl: Math.max(0, params.flushMs),
      perf: Date,
    });
  }

  private remember(groups: Map<string, typeof errorGroup.$inferSelect>) {
    groups.forEach((group, key) => this.known.set(key, group));
  }

  private defer(observation: ErrorObservation) {
    const key = getGroupKey(observation.projectId, observation.fingerprint);
    const deferred = this.pending.get(key);

    if (!deferred || Date.parse(observation.timestamp) > Date.parse(deferred.timestamp)) {
      this.pending.set(key, observation);
    }
  }

  async fold(
    observations: readonly ErrorObservation[],
  ): Promise<Map<string, typeof errorGroup.$inferSelect>> {
    if (this.params.flushMs <= 0) {
      return this.params.fold(observations);
    }

    const groups = new Map<string, typeof errorGroup.$inferSelect>();

    const unknown = observations.filter((observation) => {
      const key = getGroupKey(observation.projectId, observation.fingerprint);
      const group = this.known.get(key);

      if (group === undefined) {
        return true;
      }

      groups.set(key, group);
      this.defer(observation);
      return false;
    });

    if (unknown.length > 0) {
      const folded = await this.params.fold(unknown);
      this.remember(folded);
      folded.forEach((group, key) => groups.set(key, group));
    }

    return groups;
  }

  flush(): Promise<void> {
    this.flushing = this.flushing.then(async () => {
      const observations = [...this.pending.values()];

      if (observations.length === 0) {
        return;
      }

      this.pending = new Map();

      try {
        this.remember(await this.params.fold(observations));
      } catch (error) {
        observations.forEach((observation) => this.defer(observation));
        log.error({ err: error }, "Error group flush failed");
      }
    });

    return this.flushing;
  }

  start() {
    if (this.params.flushMs <= 0 || this.timer !== undefined) {
      return;
    }

    this.timer = setInterval(() => void this.flush(), this.params.flushMs);
    this.timer.unref();
  }

  async stop() {
    if (this.timer !== undefined) {
      clearInterval(this.timer);
      this.timer = undefined;
    }

    await this.flush();
  }
}
