import type { RedisClient } from "bun";
import { z } from "zod";

const rateLimitScript = `
local count = redis.call('INCRBY', KEYS[1], ARGV[2])
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {count, ttl}
`;

interface IncrementRateLimitParams {
  amount: number;
  key: string;
  redis: Pick<RedisClient, "send">;
  windowMs: number;
}

export const incrementRateLimit = async ({
  amount,
  redis,
  key,
  windowMs,
}: IncrementRateLimitParams) => {
  const [count, ttlMs] = z
    .tuple([z.number(), z.number()])
    .parse(await redis.send("EVAL", [rateLimitScript, "1", key, String(windowMs), String(amount)]));

  return { count, ttlMs };
};
