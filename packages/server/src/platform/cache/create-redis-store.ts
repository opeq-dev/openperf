import { timeout, TimeoutError } from "radashi";

import { logger } from "../logging";
import { FAILURE_LOG_INTERVAL_MS, REDIS_COOLDOWN_MS, REDIS_TIMEOUT_MS } from "./constants";
import { ThrottledLog } from "./throttled-log";
import type { CacheStore, RedisStoreClient } from "./types";

interface CreateRedisStoreParams {
  client: RedisStoreClient;
  now?: () => number;
}

interface RunParams<T> {
  command: string;
  execute: () => Promise<T>;
  force?: boolean;
}

const log = logger.child({ module: "redis-store" });

const toTtl = (ttlMs: number) => Math.max(1, Math.ceil(ttlMs));

export const createRedisStore = ({
  client,
  now = Date.now,
}: CreateRedisStoreParams): CacheStore => {
  const failures = new ThrottledLog({ intervalMs: FAILURE_LOG_INTERVAL_MS, now });
  let unavailableUntil = Number.NEGATIVE_INFINITY;

  void client.connect().catch(() => undefined);

  const run = async <T>({ command, execute, force = false }: RunParams<T>) => {
    if (!force && now() < unavailableUntil) {
      return undefined;
    }

    try {
      return await Promise.race([execute(), timeout(REDIS_TIMEOUT_MS)]);
    } catch (error) {
      if (error instanceof TimeoutError) {
        unavailableUntil = now() + REDIS_COOLDOWN_MS;
      }

      failures.report((suppressed) => {
        log.warn({ command, suppressed, err: error }, "Redis command failed, loading directly");
      });

      return undefined;
    }
  };

  return {
    get: async (key) => {
      return (await run({ command: "GET", execute: () => client.getBuffer(key) })) ?? undefined;
    },
    getMany: async (keys) => {
      const values = await run({ command: "MGET", execute: () => client.mget(...keys) });
      return values?.map((value) => value ?? undefined);
    },
    set: async ({ key, value, ttlMs }) => {
      await run({ command: "SET", execute: () => client.set(key, value, "PX", toTtl(ttlMs)) });
    },
    setMany: async ({ keys, value, ttlMs }) => {
      await run({
        command: "SET",
        execute: () => Promise.all(keys.map((key) => client.set(key, value, "PX", toTtl(ttlMs)))),
      });
    },
    delete: async (key) => {
      await run({ command: "DEL", execute: () => client.del(key), force: true });
    },
    disconnect: () => client.close(),
  };
};
