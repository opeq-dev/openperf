import { z } from "zod";

import type { IntegrationConfig } from "../../types";

export const discordEnvSchema = z.object({
  DISCORD_CLIENT_ID: z.string().min(1).optional(),
  DISCORD_CLIENT_SECRET: z.string().min(1).optional(),
  DISCORD_BOT_TOKEN: z.string().min(1).optional(),
});

export type DiscordConfig = IntegrationConfig<typeof discordEnvSchema>;
