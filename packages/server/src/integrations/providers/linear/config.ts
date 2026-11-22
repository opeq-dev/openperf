import { z } from "zod";

import type { IntegrationConfig } from "../../types";

export const linearEnvSchema = z.object({
  LINEAR_CLIENT_ID: z.string().min(1).optional(),
  LINEAR_CLIENT_SECRET: z.string().min(1).optional(),
});

export type LinearConfig = IntegrationConfig<typeof linearEnvSchema>;
