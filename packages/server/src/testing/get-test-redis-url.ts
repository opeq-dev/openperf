import { TEST_REDIS_URL } from "./constants";

export const getTestRedisUrl = (db: number) =>
  Object.assign(new URL(TEST_REDIS_URL), { pathname: `/${db}` }).href;
