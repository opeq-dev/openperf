import { z } from "zod";

export const ingestEnvSchema = z.object({
  INGEST_QUEUE_LIMIT: z.coerce.number().int().min(100).default(10_000),
  INGEST_MEMORY_LIMIT_RATIO: z.coerce.number().min(0.1).max(0.95).default(0.8),
  INGEST_PROJECT_BYTES_PER_MINUTE: z.coerce.number().int().min(0).default(536_870_912),
  INGEST_REQUEST_MAX_BYTES: z.coerce.number().int().min(1_048_576).default(33_554_432),
  INGEST_BATCH_MAX_ENTRIES: z.coerce.number().int().min(1).max(1000).default(256),
  INGEST_BATCH_MAX_BYTES: z.coerce.number().int().min(65_536).max(268_435_456).default(16_777_216),
  INGEST_RETRY_BACKOFF_MS: z.coerce.number().int().min(1).max(600_000).default(5000),
  INGEST_RETRY_MAX_BACKOFF_MS: z.coerce.number().int().min(1).max(3_600_000).default(300_000),
  INGEST_DEAD_LETTER_AFTER_MS: z.coerce
    .number()
    .int()
    .min(60_000)
    .max(604_800_000)
    .default(86_400_000),
  INGEST_DEAD_LETTER_LIMIT: z.coerce.number().int().min(100).default(10_000),
  INGEST_DEAD_LETTER_MEMORY_RATIO: z.coerce.number().min(0.001).max(0.5).default(0.03),
  INGEST_OUTAGE_BACKOFF_MS: z.coerce.number().int().min(1).max(60_000).default(1000),
  INGEST_OUTAGE_MAX_BACKOFF_MS: z.coerce.number().int().min(1).max(600_000).default(30_000),
  INGEST_INSERT_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(3),
  INGEST_RETRY_BASE_MS: z.coerce.number().int().min(1).max(60_000).default(250),
  INGEST_DRAIN_IDLE_MS: z.coerce.number().int().min(1).max(10_000).default(100),
  INGEST_KEY_CACHE_MS: z.coerce.number().int().min(1000).max(3_600_000).default(30_000),
  INGEST_KEY_NEGATIVE_MS: z.coerce.number().int().min(100).max(600_000).default(5000),
});

export type IngestEnv = z.infer<typeof ingestEnvSchema>;

export const errorProcessingEnvSchema = z.object({
  ERROR_GROUP_FLUSH_MS: z.coerce.number().int().min(0).max(300_000).default(10_000),
  ERROR_INTAKE_TIMEOUT_MS: z.coerce.number().int().min(1000).max(600_000).default(120_000),
  SOURCE_MAP_CACHE_BYTES: z.coerce.number().int().min(1_048_576).default(268_435_456),
  SYMBOLICATION_TIMEOUT_MS: z.coerce.number().int().min(100).max(60_000).default(5000),
});
