import { z } from "zod";

import type { ClickhouseConfig } from "./clickhouse-connection";

export const clickhouseEnvSchema = z.object({
  CLICKHOUSE_URL: z.url(),
  CLICKHOUSE_USER: z.string(),
  CLICKHOUSE_PASSWORD: z.string(),
  CLICKHOUSE_DATABASE: z.string(),
  CLICKHOUSE_EXTERNAL_GROUP_BY_BYTES: z.coerce.number().int().min(1).default(536_870_912),
  CLICKHOUSE_EXTERNAL_SORT_BYTES: z.coerce.number().int().min(1).default(536_870_912),
  CLICKHOUSE_MAX_MEMORY_USAGE: z.coerce.number().int().min(1).default(1_073_741_824),
  CLICKHOUSE_MAX_EXECUTION_TIME_SECONDS: z.coerce.number().min(1).default(60),
  CLICKHOUSE_MAX_CONCURRENT_READS: z.coerce.number().int().min(1).optional(),
});

type ClickhouseEnv = z.infer<typeof clickhouseEnvSchema>;

export const getClickhouseConfig = (env: ClickhouseEnv): ClickhouseConfig => ({
  url: env.CLICKHOUSE_URL,
  database: env.CLICKHOUSE_DATABASE,
  username: env.CLICKHOUSE_USER,
  password: env.CLICKHOUSE_PASSWORD,
  limits: {
    maxMemoryUsage: env.CLICKHOUSE_MAX_MEMORY_USAGE,
    externalGroupByBytes: env.CLICKHOUSE_EXTERNAL_GROUP_BY_BYTES,
    externalSortBytes: env.CLICKHOUSE_EXTERNAL_SORT_BYTES,
    maxExecutionTime: env.CLICKHOUSE_MAX_EXECUTION_TIME_SECONDS,
    maxConcurrentReads: env.CLICKHOUSE_MAX_CONCURRENT_READS,
  },
});
