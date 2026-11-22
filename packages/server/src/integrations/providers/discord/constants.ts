import { z } from "zod";

export const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";

export const DISCORD_API_ORIGIN = "https://discord.com/api/v10";

export const DISCORD_WEBHOOK_PREFIX = "https://discord.com/api/webhooks/";

export const DISCORD_PERMANENT_STATUSES: readonly number[] = [401, 403, 404];

export const discordCredentialsSchema = z.object({
  webhookUrl: z.url().refine((url) => url.startsWith(DISCORD_WEBHOOK_PREFIX)),
});

export type DiscordCredentials = z.infer<typeof discordCredentialsSchema>;
