import { isSecretMatch } from "../../../platform/secrets";
import { defineIntegration } from "../../define";
import { sealChannel } from "../../libs/runtime";
import { telegramEnvSchema } from "./config";
import { TELEGRAM_SECRET_HEADER, telegramCredentialsSchema } from "./constants";
import { readTelegramUpdate } from "./read-telegram-update";
import { registerTelegramWebhook } from "./register-telegram-webhook";
import { sendTelegramAlert } from "./send-telegram-alert";

export const telegramIntegration = defineIntegration({
  id: "telegram",
  env: telegramEnvSchema,
  credentials: telegramCredentialsSchema,
  setup: (context) => ({
    connect: {
      kind: "deep-link",
      start: (params) =>
        `https://t.me/${context.config.TELEGRAM_BOT_USERNAME}?startgroup=${params.state}`,
    },
    inbound: {
      register: (url) =>
        registerTelegramWebhook({ config: context.config, url, fetch: context.fetch }),
      verify: (headers) =>
        isSecretMatch({
          expected: context.config.TELEGRAM_WEBHOOK_SECRET,
          received: headers[TELEGRAM_SECRET_HEADER],
        }),
      receive: (body) => {
        const event = readTelegramUpdate(body);

        if (event?.type === "connect") {
          return { ...event, channel: sealChannel(event.channel, context) };
        }

        if (event?.type === "migrate") {
          return { ...event, credentials: context.seal(event.credentials) };
        }

        return event;
      },
    },
    alerts: {
      send: async (params) =>
        sendTelegramAlert({
          ...params,
          credentials: context.open(params.credentials),
          config: context.config,
          fetch: context.fetch,
        }),
    },
  }),
});
