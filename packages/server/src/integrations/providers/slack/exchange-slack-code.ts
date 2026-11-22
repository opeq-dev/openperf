import { z } from "zod";

import { requestOauthToken } from "../../libs/oauth";
import type { ConnectedChannel, ExchangeParams, Fetcher } from "../../types";
import type { SlackConfig } from "./config";
import { SLACK_TOKEN_URL, SLACK_WEBHOOK_PREFIX, type SlackCredentials } from "./constants";

interface ExchangeSlackCodeParams extends ExchangeParams {
  config: SlackConfig;
  fetch: Fetcher;
}

const grantSchema = z.object({
  ok: z.boolean(),
  error: z.string().optional(),
  team: z.object({ id: z.string(), name: z.string() }).nullish(),
  incoming_webhook: z
    .object({ url: z.url(), channel: z.string(), channel_id: z.string() })
    .nullish(),
});

export const exchangeSlackCode = async (
  params: ExchangeSlackCodeParams,
): Promise<ConnectedChannel<SlackCredentials>> => {
  const response = await requestOauthToken({
    provider: "slack",
    url: SLACK_TOKEN_URL,
    clientId: params.config.SLACK_CLIENT_ID,
    clientSecret: params.config.SLACK_CLIENT_SECRET,
    grant: {
      grant_type: "authorization_code",
      code: params.code,
      redirect_uri: params.redirectUri,
    },
    fetch: params.fetch,
  });

  const grant = grantSchema.parse(response.body);

  if (
    !response.ok ||
    !grant.ok ||
    !grant.team ||
    !grant.incoming_webhook?.url.startsWith(SLACK_WEBHOOK_PREFIX)
  ) {
    throw new Error(`slack did not grant a webhook: ${grant.error ?? response.status}`);
  }

  return {
    externalId: `${grant.team.id}:${grant.incoming_webhook.channel_id}`,
    name: grant.incoming_webhook.channel,
    workspace: grant.team.name,
    credentials: { webhookUrl: grant.incoming_webhook.url },
  };
};
