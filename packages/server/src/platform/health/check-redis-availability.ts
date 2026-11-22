import type { RedisClient } from "bun";

import { checkAvailability } from "./check-availability";

export const checkRedisAvailability = (redis: Pick<RedisClient, "send">) =>
  checkAvailability({ check: () => redis.send("PING", []) });
