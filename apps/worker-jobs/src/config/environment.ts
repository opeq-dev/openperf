import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { emailEnvSchema, emailFromRefinement } from "@openperf/server/email";
import { integrationsEnvSchema } from "@openperf/server/integrations";
import { loggingEnvSchema } from "@openperf/server/logging";
import { postgresEnvSchema } from "@openperf/server/postgres";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z
  .object({
    ...postgresEnvSchema.shape,
    REDIS_CACHE_URL: z.url(),
    API_ORIGIN: z.url(),
    APP_DASHBOARD_ORIGIN: z.url(),
    ...clickhouseEnvSchema.shape,
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65_535).default(4200),
    JOB_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(5),
    ALERT_EVENT_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(30),
    ...emailEnvSchema.shape,
    ...integrationsEnvSchema.shape,
    ...objectStorageEnvSchema.shape,
    ...loggingEnvSchema.shape,
  })
  .refine(...emailFromRefinement);

export const environment = environmentSchema.parse(process.env);
