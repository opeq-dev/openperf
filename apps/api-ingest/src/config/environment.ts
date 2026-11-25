import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { ingestEnvSchema } from "@openperf/server/ingest";
import { loggingEnvSchema } from "@openperf/server/logging";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string(),
  REDIS_STATE_URL: z.url(),
  REDIS_CACHE_URL: z.url(),
  ...clickhouseEnvSchema.shape,
  PORT: z.coerce.number().int().min(1).max(65_535).default(4100),
  ...ingestEnvSchema.shape,
  ...loggingEnvSchema.shape,
  ...objectStorageEnvSchema.shape,
  INGEST_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(10_000),
  TRUSTED_PROXIES: z.string().min(1).default("loopback"),
  INGEST_WORKERS: z.coerce.number().int().min(1).max(64).default(1),
});

export const environment = environmentSchema.parse(process.env);
