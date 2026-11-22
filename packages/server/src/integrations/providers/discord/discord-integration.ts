import { defineIntegration } from "../../define";
import { createOauthConnect } from "../../libs/connect";
import { discordEnvSchema } from "./config";
import { DISCORD_AUTHORIZE_URL, discordCredentialsSchema } from "./constants";
import { exchangeDiscordCode } from "./exchange-discord-code";
import { sendDiscordAlert } from "./send-discord-alert";

export const discordIntegration = defineIntegration({
  id: "discord",
  env: discordEnvSchema,
  credentials: discordCredentialsSchema,
  setup: (context) => ({
    connect: createOauthConnect({
      vault: context,
      authorizeUrl: DISCORD_AUTHORIZE_URL,
      clientId: context.config.DISCORD_CLIENT_ID,
      scope: "bot webhook.incoming",
      query: { response_type: "code" },
      exchange: (params) =>
        exchangeDiscordCode({ ...params, config: context.config, fetch: context.fetch }),
    }),
    alerts: {
      send: async (params) =>
        sendDiscordAlert({
          ...params,
          credentials: context.open(params.credentials),
          fetch: context.fetch,
        }),
    },
  }),
});
