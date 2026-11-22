import { z } from "zod";

import { buildResponseError, postJson, readJson } from "../../libs/http";
import type { Fetcher, SendAlertParams } from "../../types";
import type { TelegramConfig } from "./config";
import { TELEGRAM_API_ORIGIN, type TelegramCredentials } from "./constants";
import { formatTelegramMessage } from "./format-telegram-message";

interface SendTelegramAlertParams extends SendAlertParams<TelegramCredentials> {
  config: TelegramConfig;
  fetch: Fetcher;
}

const responseSchema = z
  .object({
    ok: z.boolean().optional(),
    description: z.string().optional(),
    parameters: z.object({ retry_after: z.number().optional() }).optional(),
  })
  .catch({});

export const sendTelegramAlert = async (params: SendTelegramAlertParams) => {
  const response = await postJson({
    provider: "telegram",
    url: `${TELEGRAM_API_ORIGIN}/bot${params.config.TELEGRAM_BOT_TOKEN}/sendMessage`,
    body: {
      chat_id: params.credentials.chatId,
      text: formatTelegramMessage(params.message),
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
    },
    fetch: params.fetch,
  });

  const body = responseSchema.parse(readJson(response.text));

  if (response.status >= 200 && response.status < 300 && body.ok !== false) {
    return;
  }

  throw buildResponseError({
    ...response,
    provider: "telegram",
    permanent:
      response.status === 403 || /chat not found|bot was kicked/iu.test(body.description ?? ""),
    reason: body.description,
    retryAfterSeconds: body.parameters?.retry_after,
  });
};
