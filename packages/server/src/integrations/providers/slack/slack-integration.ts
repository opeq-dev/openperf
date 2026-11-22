import { defineIntegration } from "../../define";
import { createOauthConnect } from "../../libs/connect";
import { slackEnvSchema } from "./config";
import { SLACK_AUTHORIZE_URL, slackCredentialsSchema } from "./constants";
import { exchangeSlackCode } from "./exchange-slack-code";
import { sendSlackAlert } from "./send-slack-alert";

export const slackIntegration = defineIntegration({
  id: "slack",
  env: slackEnvSchema,
  credentials: slackCredentialsSchema,
  setup: (context) => ({
    connect: createOauthConnect({
      vault: context,
      authorizeUrl: SLACK_AUTHORIZE_URL,
      clientId: context.config.SLACK_CLIENT_ID,
      scope: "incoming-webhook",
      exchange: (params) =>
        exchangeSlackCode({ ...params, config: context.config, fetch: context.fetch }),
    }),
    alerts: {
      send: async (params) =>
        sendSlackAlert({
          ...params,
          credentials: context.open(params.credentials),
          fetch: context.fetch,
        }),
    },
  }),
});
