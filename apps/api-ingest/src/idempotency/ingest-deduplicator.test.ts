import type { QueueRedis } from "@openperf/server/ingest";
import { describe, expect, it, vi } from "vite-plus/test";

import { IngestDeduplicator } from "./ingest-deduplicator";

const body = new TextEncoder().encode("{}");

const createRedis = (send: QueueRedis["send"]) => ({ send: vi.fn<QueueRedis["send"]>(send) });

const failingRedis = () => createRedis(() => Promise.reject(new Error("OOM")));

describe("IngestDeduplicator", () => {
  it("should give the same body different keys for different signals", () => {
    const deduplicator = new IngestDeduplicator({ redis: failingRedis(), windowMs: 1000 });
    expect(deduplicator.toKey({ body, projectId: "a", signal: "traces" })).not.toBe(
      deduplicator.toKey({ body, projectId: "a", signal: "logs" }),
    );
  });

  it("should remember a key for the window", async () => {
    const redis = createRedis(() => Promise.resolve("OK"));
    await new IngestDeduplicator({ redis, windowMs: 1000 }).remember("key");
    expect(redis.send).toHaveBeenCalledWith("SET", ["key", "1", "PX", "1000"]);
  });

  it("should let requests through and swallow the mark when redis fails", async () => {
    const deduplicator = new IngestDeduplicator({ redis: failingRedis(), windowMs: 1000 });
    await expect(deduplicator.isDuplicate("key")).resolves.toBe(false);
    await expect(deduplicator.remember("key")).resolves.toBeUndefined();
  });

  it("should never touch redis when the window is zero", async () => {
    const redis = failingRedis();
    const deduplicator = new IngestDeduplicator({ redis, windowMs: 0 });
    await expect(deduplicator.isDuplicate("key")).resolves.toBe(false);
    await deduplicator.remember("key");
    expect(redis.send).not.toHaveBeenCalled();
  });
});
