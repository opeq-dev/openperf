import { describe, expect, it, vi } from "bun:test";

import type { RedisClient } from "bun";

import { BufferedRateLimiter } from "./buffered-rate-limiter";

const createLimiter = (reply: () => Promise<unknown>, limit = 2) => {
  const clock = { now: 1000 };
  const redis = { send: vi.fn<RedisClient["send"]>(reply) };
  const limiter = new BufferedRateLimiter({
    limit,
    redis,
    prefix: "test",
    windowMs: 60_000,
    syncMs: 1,
    now: () => clock.now,
  });

  return { clock, limiter, redis };
};

describe("BufferedRateLimiter", () => {
  it("should never limit nor touch redis when the limit is zero", async () => {
    const { limiter, redis } = createLimiter(() => Promise.resolve([100, 1000]), 0);
    expect(limiter.consume("key")).toBeNull();
    await Bun.sleep(5);
    expect(redis.send).not.toHaveBeenCalled();
  });

  it("should limit a key by its own count before redis answers", () => {
    const { limiter } = createLimiter(() => Promise.resolve([1, 60_000]));
    expect(limiter.consume("key")).toBeNull();
    expect(limiter.consume("key")).toBeNull();
    expect(limiter.consume("key")).toBe(60_000);
    expect(limiter.consume("other")).toBeNull();
  });

  it("should send what it counted in one call and limit by the shared count until the window ends", async () => {
    const { clock, limiter, redis } = createLimiter(() => Promise.resolve([5, 40_000]), 10);
    limiter.consume("key");
    limiter.consume("key", 2);
    await Bun.sleep(5);
    expect(redis.send).toHaveBeenCalledTimes(1);
    expect(redis.send.mock.lastCall?.[1]).toEqual(
      expect.arrayContaining(["test:key", "60000", "3"]),
    );
    expect(limiter.consume("key", 5)).toBeNull();
    expect(limiter.consume("key")).toBe(40_000);
    clock.now += 40_000;
    expect(limiter.consume("key")).toBeNull();
  });

  it("should count what it is sending while redis has not answered", async () => {
    const { limiter, redis } = createLimiter(() => Promise.withResolvers<unknown>().promise, 3);
    limiter.consume("key");
    limiter.consume("key");
    await Bun.sleep(5);
    expect(redis.send).toHaveBeenCalledTimes(1);
    expect(limiter.consume("key")).toBeNull();
    expect(limiter.consume("key")).toBe(60_000);
  });

  it("should keep limiting by its own count when redis fails", async () => {
    const { limiter } = createLimiter(() => Promise.reject(new Error("OOM")));
    limiter.consume("key");
    limiter.consume("key");
    await Bun.sleep(5);
    expect(limiter.consume("key")).toBe(60_000);
  });

  it("should batch multiple keys into a single redis eval call", async () => {
    const { limiter, redis } = createLimiter(() => Promise.resolve([2, 50_000, 3, 45_000]), 10);
    limiter.consume("a", 2);
    limiter.consume("b", 3);
    await Bun.sleep(5);
    expect(redis.send).toHaveBeenCalledTimes(1);
    expect(redis.send.mock.lastCall?.[1]).toEqual(
      expect.arrayContaining(["2", "test:a", "test:b", "60000", "2", "3"]),
    );
  });

  it("should check a key without incrementing when amount is zero", () => {
    const { limiter } = createLimiter(() => Promise.resolve([1, 60_000]), 2);
    expect(limiter.consume("key", 0)).toBeNull();
    expect(limiter.consume("key", 1)).toBeNull();
    expect(limiter.consume("key", 0)).toBeNull();
    expect(limiter.consume("key", 1)).toBeNull();
    expect(limiter.consume("key", 0)).toBe(60_000);
  });

  it("should evict the oldest key when the map reaches maxKeys", () => {
    const clock = { now: 1000 };
    const redis = { send: vi.fn<RedisClient["send"]>(() => Promise.resolve([1, 60_000])) };
    const limiter = new BufferedRateLimiter({
      limit: 1,
      maxKeys: 2,
      redis,
      prefix: "test",
      windowMs: 60_000,
      syncMs: 10_000,
      now: () => clock.now,
    });
    expect(limiter.consume("first")).toBeNull();
    expect(limiter.consume("second")).toBeNull();
    expect(limiter.consume("third")).toBeNull();
    expect(limiter.consume("first")).toBeNull();
  });

  it("should purge expired counters during sync and eviction", async () => {
    const clock = { now: 1000 };
    const redis = { send: vi.fn<RedisClient["send"]>(() => Promise.resolve([1, 1000])) };
    const limiter = new BufferedRateLimiter({
      limit: 5,
      maxKeys: 2,
      redis,
      prefix: "test",
      windowMs: 1000,
      syncMs: 1,
      now: () => clock.now,
    });
    limiter.consume("a");
    await Bun.sleep(5);
    clock.now += 2000;
    await Bun.sleep(5);
    expect(limiter.consume("a", 0)).toBeNull();

    limiter.consume("b");
    limiter.consume("c");
    await Bun.sleep(5);
    clock.now += 2000;
    expect(limiter.consume("d")).toBeNull();
  });
});
