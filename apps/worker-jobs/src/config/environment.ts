import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { emailEnvSchema, emailFromRefinement } from "@openperf/server/email";
import { integrationsEnvSchema } from "@openperf/server/integrations";
import { loggingEnvSchema } from "@openperf/server/logging";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z
  .object({
    DATABASE_URL: z.string(),
    DATABASE_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(1000).max(600_000).default(60_000),
    REDIS_CACHE_URL: z.url(),
    API_ORIGIN: z.url(),
    APP_DASHBOARD_ORIGIN: z.url(),
    ...clickhouseEnvSchema.shape,
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65_535).default(4200),
    ALERT_DELIVERY_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(5),
    ALERT_EVALUATION_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(4),
    ALERT_EVENT_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(30),
    WEBHOOK_DELIVERY_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(5),
    ...emailEnvSchema.shape,
    ...integrationsEnvSchema.shape,
    ...objectStorageEnvSchema.shape,
    ...loggingEnvSchema.shape,
  })
  .refine(...emailFromRefinement);

export const environment = environmentSchema.parse(process.env);
