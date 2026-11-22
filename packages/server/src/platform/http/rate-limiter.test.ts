import type { RedisClient } from "bun";
import { describe, expect, it, vi } from "vite-plus/test";

import { RateLimiter } from "./rate-limiter";

const redisCounting = (count: number) => ({
  send: vi.fn<RedisClient["send"]>(() => Promise.resolve([count, 1000])),
});

describe("RateLimiter", () => {
  it("should never limit nor touch redis when the limit is zero", async () => {
    const redis = redisCounting(1_000_000);
    await expect(
      new RateLimiter({ limit: 0, prefix: "test", redis, windowMs: 1000 }).consume("key"),
    ).resolves.toBeNull();
    expect(redis.send).not.toHaveBeenCalled();
  });

  it.each([
    { count: 5, retryAfterMs: null },
    { count: 6, retryAfterMs: 1000 },
  ])(
    "should ask the $count request of 5 allowed to wait $retryAfterMs ms",
    async ({ count, retryAfterMs }) => {
      const limiter = new RateLimiter({
        limit: 5,
        prefix: "test",
        redis: redisCounting(count),
        windowMs: 1000,
      });
      await expect(limiter.consume("key")).resolves.toBe(retryAfterMs);
    },
  );

  it("should let requests through when redis fails", async () => {
    const redis = { send: vi.fn<RedisClient["send"]>(() => Promise.reject(new Error("OOM"))) };
    const limiter = new RateLimiter({ limit: 5, prefix: "test", redis, windowMs: 1000 });
    await expect(limiter.consume("key")).resolves.toBeNull();
    await expect(limiter.getRetryDelay("key")).resolves.toBeNull();
  });

  it.each([
    { count: null, ttlMs: 1000, retryAfterMs: null },
    { count: "4", ttlMs: 1000, retryAfterMs: null },
    { count: "5", ttlMs: 1000, retryAfterMs: 1000 },
    { count: "5", ttlMs: -2, retryAfterMs: null },
  ])(
    "should ask to wait $retryAfterMs ms once $count of 5 allowed are used with $ttlMs ms left",
    async ({ count, ttlMs, retryAfterMs }) => {
      const redis = {
        send: vi.fn<RedisClient["send"]>((command) =>
          Promise.resolve(command === "GET" ? count : ttlMs),
        ),
      };
      await expect(
        new RateLimiter({ limit: 5, prefix: "test", redis, windowMs: 1000 }).getRetryDelay("key"),
      ).resolves.toBe(retryAfterMs);
    },
  );
});
