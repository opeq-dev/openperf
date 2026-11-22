import { afterAll, describe, expect, it } from "vite-plus/test";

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
});
