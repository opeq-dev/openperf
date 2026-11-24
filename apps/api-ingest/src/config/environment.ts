import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { ingestEnvSchema } from "@openperf/server/ingest";
import { loggingEnvSchema } from "@openperf/server/logging";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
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
  OTLP_MAX_BODY_BYTES: z.coerce
    .number()
    .int()
    .min(1024)
    .default(10 * 1024 * 1024),
  OTLP_MAX_RECORDS: z.coerce.number().int().min(1).default(DEFAULT_OTLP_LIMITS.records),
  OTLP_MAX_ATTRIBUTES: z.coerce.number().int().min(1).default(DEFAULT_OTLP_LIMITS.attributes),
  INGEST_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(10_000),
  INGEST_IP_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(10_000),
  INGEST_IDEMPOTENCY_WINDOW_MS: z.coerce.number().int().min(0).default(900_000),
  INGEST_REPLAY_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(60_000),
  INGEST_REPLAY_BYTES_PER_MINUTE: z.coerce
    .number()
    .int()
    .min(0)
    .default(256 * 1024 * 1024),
  TRUSTED_PROXIES: z.string().min(1).default("loopback"),
});

export const environment = environmentSchema.parse(process.env);
