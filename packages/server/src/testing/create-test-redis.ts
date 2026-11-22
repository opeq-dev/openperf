import { RedisClient } from "bun";

import { TEST_REDIS_URL } from "./constants";

export const createTestRedis = () => new RedisClient(TEST_REDIS_URL);
