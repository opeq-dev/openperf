import { buildResponseError, sendRequest } from "../../libs/http";
import type { Fetcher } from "../../types";
import type { TelegramConfig } from "./config";
import { TELEGRAM_API_ORIGIN } from "./constants";

interface RegisterTelegramWebhookParams {
  config: TelegramConfig;
  fetch: Fetcher;
  url: string;
}

export const registerTelegramWebhook = async (params: RegisterTelegramWebhookParams) => {
  const response = await sendRequest({
    fetch: params.fetch,
    provider: "telegram",
    url: `${TELEGRAM_API_ORIGIN}/bot${params.config.TELEGRAM_BOT_TOKEN}/setWebhook`,
    init: {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url: params.url,
        secret_token: params.config.TELEGRAM_WEBHOOK_SECRET,
        allowed_updates: ["message", "my_chat_member"],
      }),
    },
  });

  if (!response.ok) {
    throw buildResponseError({
      provider: "telegram",
      status: response.status,
      headers: response.headers,
      text: await response.text(),
      permanent: false,
    });
  }
};
