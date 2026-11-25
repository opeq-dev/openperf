import { loggingEnvSchema } from "@openperf/server/logging";
import { z } from "zod";

const migrationEnvironmentSchema = z.object({
  DATABASE_URL: z.string(),
  ...loggingEnvSchema.shape,
});

export const readMigrationEnvironment = (source: Record<string, string | undefined> = Bun.env) =>
  migrationEnvironmentSchema.parse(source);
