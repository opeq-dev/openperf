import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { loggingEnvSchema } from "@openperf/server/logging";
import { postgresEnvSchema } from "@openperf/server/postgres";
import { z } from "zod";

const environmentSchema = z.object({
  ...postgresEnvSchema.shape,
  REDIS_STATE_URL: z.url(),
  REDIS_CACHE_URL: z.url(),
  ...clickhouseEnvSchema.shape,
  API_ORIGIN: z.url().default("http://localhost:4000"),
  API_INTERNAL_ORIGIN: z.url().optional(),
  MCP_ORIGIN: z.url().default("http://localhost:4500"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(4500),
  MCP_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(0).default(600),
  TRUSTED_PROXIES: z.string().min(1).default("loopback"),
  ...loggingEnvSchema.shape,
});

export const readEnvironment = (source: Record<string, string | undefined> = process.env) =>
  environmentSchema.parse(source);
