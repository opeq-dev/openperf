import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { errorProcessingEnvSchema } from "@openperf/server/ingest";
import { loggingEnvSchema } from "@openperf/server/logging";
import { postgresEnvSchema } from "@openperf/server/postgres";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z.object({
  ...postgresEnvSchema.shape,
  REDIS_STATE_URL: z.url(),
  ...clickhouseEnvSchema.shape,
  PORT: z.coerce.number().int().min(1).max(65_535).default(4400),
  ...objectStorageEnvSchema.shape,
  ...errorProcessingEnvSchema.shape,
  ...loggingEnvSchema.shape,
});

export const environment = environmentSchema.parse(process.env);
