import type { RedisClient } from "bun";

import { incrementRateLimit } from "./increment-rate-limit";

interface RateLimiterParams {
  limit: number;
  prefix: string;
  redis: Pick<RedisClient, "send">;
  windowMs: number;
}

export class RateLimiter {
  constructor(private readonly params: RateLimiterParams) {}

  async consume(key: string, amount = 1): Promise<null | number> {
    if (this.params.limit === 0) {
      return null;
    }

    try {
      const { count, ttlMs } = await incrementRateLimit({
        amount,
        redis: this.params.redis,
        key: `${this.params.prefix}:${key}`,
        windowMs: this.params.windowMs,
      });

      return count > this.params.limit ? ttlMs : null;
    } catch {
      return null;
    }
  }

  async getRetryDelay(key: string): Promise<null | number> {
    if (this.params.limit === 0) {
      return null;
    }

    const counterKey = `${this.params.prefix}:${key}`;

    try {
      if (Number(await this.params.redis.send("GET", [counterKey])) < this.params.limit) {
        return null;
      }

      const ttlMs = Number(await this.params.redis.send("PTTL", [counterKey]));
      return ttlMs > 0 ? ttlMs : null;
    } catch {
      return null;
    }
  }
}
