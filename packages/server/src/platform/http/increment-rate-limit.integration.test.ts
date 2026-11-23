import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestRedis } from "../../testing";
import { incrementRateLimit } from "./increment-rate-limit";

const redis = createTestRedis();

afterAll(() => redis.close());

describe("incrementRateLimit", () => {
  it("should count hits within one window", async () => {
    const key = crypto.randomUUID();
    expect((await incrementRateLimit({ amount: 1, redis, key, windowMs: 10_000 })).count).toBe(1);
    expect((await incrementRateLimit({ amount: 1, redis, key, windowMs: 10_000 })).count).toBe(2);
  });

  it("should report the time left in the window", async () => {
    const { ttlMs } = await incrementRateLimit({
      amount: 1,
      redis,
      key: crypto.randomUUID(),
      windowMs: 10_000,
    });
    expect(ttlMs).toBeGreaterThan(9000);
    expect(ttlMs).toBeLessThanOrEqual(10_000);
  });

  it("should start a new window once the previous one expires", async () => {
    const key = crypto.randomUUID();
    await incrementRateLimit({ amount: 1, redis, key, windowMs: 50 });
    await Bun.sleep(80);
    expect((await incrementRateLimit({ amount: 1, redis, key, windowMs: 50 })).count).toBe(1);
  });

  it("should give a counter without expiry a window instead of growing forever", async () => {
    const key = crypto.randomUUID();
    await redis.send("SET", [key, "41"]);
    const { count, ttlMs } = await incrementRateLimit({ amount: 1, redis, key, windowMs: 10_000 });
    expect(count).toBe(42);
    expect(ttlMs).toBe(10_000);
    expect(Number(await redis.send("PTTL", [key]))).toBeGreaterThan(0);
  });
});
