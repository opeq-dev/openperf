import { getErrorClaimKey, type QueueRedis } from "@openperf/server/ingest";
import { logger } from "@openperf/server/logging";
import type { NormalizedError } from "@openperf/server/otlp";

import type { ClaimedErrors } from "./types";

const log = logger.child({ module: "error-deduplication" });

interface ClaimParams {
  errors: NormalizedError[];
  projectId: string;
}

interface ErrorDeduplicatorParams {
  redis: QueueRedis;
  windowMs: number;
}

export class ErrorDeduplicator {
  constructor(private readonly params: ErrorDeduplicatorParams) {}

  async claim({ errors, projectId }: ClaimParams): Promise<ClaimedErrors> {
    if (errors.length === 0 || this.params.windowMs === 0) {
      return { errors, keys: [] };
    }

    const claims = errors.map((error) => ({ error, key: getErrorClaimKey({ error, projectId }) }));
    const keyed = claims.filter(
      (claim): claim is { error: NormalizedError; key: string } => claim.key !== null,
    );
    const replies = await Promise.allSettled(
      keyed.map(({ key }) =>
        this.params.redis.send("SET", [key, "1", "NX", "PX", String(this.params.windowMs)]),
      ),
    );
    const claimedKeys = keyed.filter((_, index) => {
      const reply = replies[index];
      return reply?.status === "fulfilled" && reply.value !== null;
    });
    const claimed = new Set<(typeof claims)[number]>(claimedKeys);
    const failure = replies.find((reply) => reply.status === "rejected");

    if (failure) {
      log.warn({ err: failure.reason }, "Error duplicate check failed");
      await this.release(claimedKeys.map((claim) => claim.key));
      return { errors, keys: [] };
    }

    return {
      errors: claims
        .filter((claim) => claim.key === null || claimed.has(claim))
        .map((claim) => claim.error),
      keys: claimedKeys.map((claim) => claim.key),
    };
  }

  async release(keys: string[]): Promise<void> {
    if (keys.length === 0) {
      return;
    }

    try {
      await this.params.redis.send("DEL", keys);
    } catch (failure) {
      log.warn({ err: failure }, "Error duplicate release failed");
    }
  }
}
