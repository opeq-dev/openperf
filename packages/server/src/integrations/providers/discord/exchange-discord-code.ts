import { z } from "zod";

import { requestOauthToken } from "../../libs/oauth";
import type { ConnectedChannel, ExchangeParams, Fetcher } from "../../types";
import type { DiscordConfig } from "./config";
import { DISCORD_API_ORIGIN, DISCORD_WEBHOOK_PREFIX, type DiscordCredentials } from "./constants";
import { readDiscordChannelName } from "./read-discord-channel-name";

interface ExchangeDiscordCodeParams extends ExchangeParams {
  config: DiscordConfig;
  fetch: Fetcher;
}

const grantSchema = z.object({
  webhook: z
    .object({ id: z.string(), url: z.url(), channel_id: z.string(), guild_id: z.string() })
    .nullish(),
  guild: z.object({ name: z.string() }).nullish(),
  error_description: z.string().optional(),
});

export const exchangeDiscordCode = async (
  params: ExchangeDiscordCodeParams,
): Promise<ConnectedChannel<DiscordCredentials>> => {
  const response = await requestOauthToken({
    provider: "discord",
    url: `${DISCORD_API_ORIGIN}/oauth2/token`,
    clientId: params.config.DISCORD_CLIENT_ID,
    clientSecret: params.config.DISCORD_CLIENT_SECRET,
    grant: {
      grant_type: "authorization_code",
      code: params.code,
      redirect_uri: params.redirectUri,
    },
    fetch: params.fetch,
  });

  const grant = grantSchema.parse(response.body);

  if (!response.ok || !grant.webhook?.url.startsWith(DISCORD_WEBHOOK_PREFIX)) {
    throw new Error(
      `discord did not grant a webhook: ${grant.error_description ?? response.status}`,
    );
  }

  const name = await readDiscordChannelName({
    botToken: params.config.DISCORD_BOT_TOKEN,
    guildId: grant.webhook.guild_id,
    channelId: grant.webhook.channel_id,
    fetch: params.fetch,
  });

  return {
    externalId: grant.webhook.id,
    name: name ?? `Discord channel ${grant.webhook.channel_id}`,
    workspace: grant.guild?.name ?? null,
    credentials: { webhookUrl: grant.webhook.url },
  };
};
