import { z } from "zod";

import type { IntegrationConfig } from "../../types";

export const slackEnvSchema = z.object({
  SLACK_CLIENT_ID: z.string().min(1).optional(),
  SLACK_CLIENT_SECRET: z.string().min(1).optional(),
});

export type SlackConfig = IntegrationConfig<typeof slackEnvSchema>;
