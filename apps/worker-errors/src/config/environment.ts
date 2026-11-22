import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { errorProcessingEnvSchema, ingestEnvSchema } from "@openperf/server/ingest";
import { loggingEnvSchema } from "@openperf/server/logging";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string(),
  DATABASE_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(1000).max(600_000).default(60_000),
  REDIS_STATE_URL: z.url(),
  ...clickhouseEnvSchema.shape,
  PORT: z.coerce.number().int().min(1).max(65_535).default(4400),
  ...ingestEnvSchema.shape,
  ...objectStorageEnvSchema.shape,
  ...errorProcessingEnvSchema.shape,
  ...loggingEnvSchema.shape,
});

export const environment = environmentSchema.parse(process.env);
