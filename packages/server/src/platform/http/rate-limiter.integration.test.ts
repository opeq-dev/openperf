import { afterAll, describe, expect, it } from "bun:test";

import { createTestRedis } from "../../testing";
import { RateLimiter } from "./rate-limiter";

const redis = createTestRedis();

afterAll(() => redis.close());

describe("RateLimiter", () => {
  it("should report how long a key stays blocked once its failures reach the limit", async () => {
    const limiter = new RateLimiter({ redis, prefix: "test", limit: 2, windowMs: 60_000 });
    const key = `auth-failure:${crypto.randomUUID()}`;
    await limiter.consume(key);
    expect(await limiter.getRetryDelay(key)).toBeNull();
    await limiter.consume(key);
    expect(await limiter.getRetryDelay(key)).toBeGreaterThan(59_000);
  });

  it("should never block a key when the limit is zero", async () => {
    const limiter = new RateLimiter({ redis, prefix: "test", limit: 0, windowMs: 60_000 });
    const key = `auth-failure:${crypto.randomUUID()}`;
    expect(await limiter.consume(key)).toBeNull();
    expect(await limiter.getRetryDelay(key)).toBeNull();
  });
});
