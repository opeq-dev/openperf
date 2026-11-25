import { z } from "zod";

export const ingestEnvSchema = z.object({
  INGEST_JOURNAL_DIR: z.string().min(1).default(".journal"),
  INGEST_JOURNAL_MAX_BYTES: z.coerce.number().int().min(16_777_216).default(8_589_934_592),
});

export const errorProcessingEnvSchema = z.object({
  ERROR_GROUP_FLUSH_MS: z.coerce.number().int().min(0).max(300_000).default(10_000),
  ERROR_INTAKE_TIMEOUT_MS: z.coerce.number().int().min(1000).max(600_000).default(120_000),
  SOURCE_MAP_CACHE_BYTES: z.coerce.number().int().min(1_048_576).default(268_435_456),
  SYMBOLICATION_TIMEOUT_MS: z.coerce.number().int().min(100).max(60_000).default(5000),
});
