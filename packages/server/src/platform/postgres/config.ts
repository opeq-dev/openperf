import { z } from "zod";

export const postgresEnvSchema = z.object({
  DATABASE_URL: z.string(),
  DATABASE_MAX_CONNECTIONS: z.coerce.number().int().min(1).default(10),
});
