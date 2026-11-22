import { describe, expect, it, vi } from "vite-plus/test";

import { readRedisMemory } from "./read-redis-memory";
import type { QueueRedis } from "./types";

const redisAnswering = (info: string) => ({
  send: vi.fn<QueueRedis["send"]>(() => Promise.resolve(info)),
});

describe("readRedisMemory", () => {
  it("should read the used memory, the limit and the policy from the memory section", async () => {
    const info = [
      "# Memory",
      "used_memory:1685768",
      "used_memory_human:1.61M",
      "used_memory_peak:2000000",
      "maxmemory:2147483648",
      "maxmemory_human:2.00G",
      "maxmemory_policy:noeviction",
      "",
    ].join("\r\n");

    expect(await readRedisMemory(redisAnswering(info))).toEqual({
      usedBytes: 1_685_768,
      maxBytes: 2_147_483_648,
      policy: "noeviction",
    });
  });

  it("should report no limit and no policy when the section leaves them out", async () => {
    expect(await readRedisMemory(redisAnswering("# Memory\r\nused_memory:10\r\n"))).toEqual({
      usedBytes: 10,
      maxBytes: 0,
      policy: null,
    });
  });
});
