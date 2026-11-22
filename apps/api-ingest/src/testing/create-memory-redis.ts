import type { QueueRedis } from "@openperf/server/ingest";
import { vi } from "vite-plus/test";

export const createMemoryRedis = () => {
  const keys = new Set<string>();

  return {
    keys,
    send: vi.fn<QueueRedis["send"]>((command, args) => {
      const [key = ""] = args;

      if (command === "DEL") {
        args.forEach((deleted) => keys.delete(deleted));
        return Promise.resolve(args.length);
      }

      if (command === "SET") {
        if (args.includes("NX") && keys.has(key)) {
          return Promise.resolve(null);
        }

        keys.add(key);
        return Promise.resolve("OK");
      }

      return Promise.resolve(keys.has(key) ? 1 : 0);
    }),
  };
};
