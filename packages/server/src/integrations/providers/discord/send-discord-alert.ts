import { z } from "zod";

import { buildResponseError, postJson, readJson } from "../../libs/http";
import type { Fetcher, SendAlertParams } from "../../types";
import { DISCORD_PERMANENT_STATUSES, type DiscordCredentials } from "./constants";
import { formatDiscordMessage } from "./format-discord-message";

interface SendDiscordAlertParams extends SendAlertParams<DiscordCredentials> {
  fetch: Fetcher;
}

const errorSchema = z
  .object({ message: z.string().optional(), retry_after: z.number().optional() })
  .catch({});

export const sendDiscordAlert = async (params: SendDiscordAlertParams) => {
  const url = new URL(params.credentials.webhookUrl);
  url.searchParams.set("wait", "true");

  const response = await postJson({
    provider: "discord",
    url: url.href,
    body: formatDiscordMessage(params.message),
    fetch: params.fetch,
  });

  if (response.status >= 200 && response.status < 300) {
    return;
  }

  const body = errorSchema.parse(readJson(response.text));

  throw buildResponseError({
    ...response,
    provider: "discord",
    permanent: DISCORD_PERMANENT_STATUSES.includes(response.status),
    reason: body.message,
    retryAfterSeconds: body.retry_after,
  });
};
