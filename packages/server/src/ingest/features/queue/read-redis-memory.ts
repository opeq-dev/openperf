import type { QueueRedis } from "./types";

const USED_MEMORY = /^used_memory:(\d+)/mu;

const MAX_MEMORY = /^maxmemory:(\d+)/mu;

const MAX_MEMORY_POLICY = /^maxmemory_policy:(\S+)/mu;

export const readRedisMemory = async (redis: QueueRedis) => {
  const info = String(await redis.send("INFO", ["memory"]));

  return {
    usedBytes: Number(USED_MEMORY.exec(info)?.[1] ?? 0),
    maxBytes: Number(MAX_MEMORY.exec(info)?.[1] ?? 0),
    policy: MAX_MEMORY_POLICY.exec(info)?.[1] ?? null,
  };
};
