import { createHash } from "node:crypto";

import type { QueueRedis } from "@openperf/server/ingest";
import { logger } from "@openperf/server/logging";

const log = logger.child({ module: "ingest-deduplication" });

interface ToKeyParams {
  body: Uint8Array;
  projectId: string;
  signal: "logs" | "traces";
}

export class IngestDeduplicator {
  constructor(private readonly params: { redis: QueueRedis; windowMs: number }) {}

  toKey({ body, projectId, signal }: ToKeyParams): string {
    return `ingest:idempotency:${projectId}:${signal}:${createHash("sha256").update(body).digest("hex")}`;
  }

  async isDuplicate(key: string): Promise<boolean> {
    if (this.params.windowMs === 0) {
      return false;
    }

    try {
      return Number(await this.params.redis.send("EXISTS", [key])) > 0;
    } catch (error) {
      log.warn({ err: error }, "Ingest duplicate check failed");
      return false;
    }
  }

  async remember(key: string): Promise<void> {
    if (this.params.windowMs === 0) {
      return;
    }

    try {
      await this.params.redis.send("SET", [key, "1", "PX", String(this.params.windowMs)]);
    } catch (error) {
      log.warn({ err: error }, "Ingest duplicate mark failed");
    }
  }
}
