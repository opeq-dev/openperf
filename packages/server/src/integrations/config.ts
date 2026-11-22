import { z } from "zod";

import type { IntegrationProvider } from "../platform/postgres";
import { integrationDefinitions } from "./registry";

export const integrationsEnvSchema = z.object({
  INTEGRATIONS_ENCRYPTION_KEY: z
    .base64()
    .refine((value) => Buffer.from(value, "base64").length === 32, {
      message: "INTEGRATIONS_ENCRYPTION_KEY must be 32 bytes encoded as base64",
    })
    .optional(),
  ...({
    ...integrationDefinitions.slack.env.shape,
    ...integrationDefinitions.discord.env.shape,
    ...integrationDefinitions.telegram.env.shape,
    ...integrationDefinitions.linear.env.shape,
    ...integrationDefinitions.github.env.shape,
  } satisfies Record<
    {
      [
        TProvider in IntegrationProvider
      ]: keyof (typeof integrationDefinitions)[TProvider]["env"]["shape"];
    }[IntegrationProvider],
    z.ZodType
  >),
});

export type IntegrationsEnv = z.infer<typeof integrationsEnvSchema>;
