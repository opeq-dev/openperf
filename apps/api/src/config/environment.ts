import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { integrationsEnvSchema } from "@openperf/server/integrations";
import { loggingEnvSchema } from "@openperf/server/logging";
import { postgresEnvSchema } from "@openperf/server/postgres";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

const environmentSchema = z.object({
  ...postgresEnvSchema.shape,
  REDIS_STATE_URL: z.url(),
  REDIS_CACHE_URL: z.url(),
  ...clickhouseEnvSchema.shape,
  API_ORIGIN: z.url(),
  APP_DASHBOARD_ORIGIN: z.url(),
  MCP_ORIGIN: z.url().default("http://localhost:4500"),
  BETTER_AUTH_SECRET: z.string().min(32),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
  TRUSTED_PROXIES: z.string().min(1).default("loopback"),
  BETTER_AUTH_COOKIE_DOMAIN: z.string().min(1).optional(),
  AUTH_GITHUB_CLIENT_ID: z.string().min(1).optional(),
  AUTH_GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
  AUTH_GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  AUTH_GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  API_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(6000),
  ...integrationsEnvSchema.shape,
  ...objectStorageEnvSchema.shape,
  ...loggingEnvSchema.shape,
});

export type Environment = z.infer<typeof environmentSchema>;

export const readEnvironment = (source: Record<string, string | undefined> = process.env) =>
  environmentSchema.parse(source);
