import { LRUCache } from "lru-cache";

import { MEMORY_STORE_MAX_ENTRIES } from "./constants";
import type { CacheStore } from "./types";

export const createMemoryStore = (): CacheStore => {
  const values = new LRUCache<string, string | Uint8Array>({ max: MEMORY_STORE_MAX_ENTRIES });

  return {
    get: (key) => {
      const value = values.get(key);
      return Promise.resolve(value instanceof Uint8Array ? value : undefined);
    },
    getMany: (keys) => {
      return Promise.resolve(
        keys.map((key) => {
          const value = values.get(key);
          return typeof value === "string" ? value : undefined;
        }),
      );
    },
    set: ({ key, value, ttlMs }) => {
      values.set(key, value, { ttl: Math.ceil(ttlMs) });
      return Promise.resolve();
    },
    setMany: ({ keys, value, ttlMs }) => {
      keys.forEach((key) => values.set(key, value, { ttl: Math.ceil(ttlMs) }));
      return Promise.resolve();
    },
    delete: (key) => {
      values.delete(key);
      return Promise.resolve();
    },
    disconnect: () => values.clear(),
  };
};
