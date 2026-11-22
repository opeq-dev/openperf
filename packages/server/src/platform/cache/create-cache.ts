import { RedisClient } from "bun";

import { Cache } from "./cache";
import { createMemoryStore } from "./create-memory-store";
import { createRedisStore } from "./create-redis-store";

interface CreateCacheParams {
  l1?: { maxBytes: number; ttlMs?: number };
  namespace: string;
  redis?: { url: string };
}

export const createCache = ({ namespace, redis, l1 }: CreateCacheParams) => {
  return new Cache({
    namespace,
    l1,
    store: redis
      ? createRedisStore({
          client: new RedisClient(redis.url, { connectionTimeout: 500, enableOfflineQueue: false }),
        })
      : createMemoryStore(),
  });
};
