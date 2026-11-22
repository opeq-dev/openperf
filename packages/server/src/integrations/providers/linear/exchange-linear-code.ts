import { requestOauthToken } from "../../libs/oauth";
import type { ConnectedChannel, ExchangeParams, Fetcher } from "../../types";
import type { LinearConfig } from "./config";
import { LINEAR_TOKEN_URL, type LinearCredentials, linearTokenGrantSchema } from "./constants";
import { toLinearCredentials } from "./to-linear-credentials";
import type { CreateLinearClient } from "./types";

interface ExchangeLinearCodeParams extends ExchangeParams {
  config: LinearConfig;
  createClient: CreateLinearClient;
  fetch: Fetcher;
  now: Date;
}

export const exchangeLinearCode = async (
  params: ExchangeLinearCodeParams,
): Promise<ConnectedChannel<LinearCredentials>> => {
  const response = await requestOauthToken({
    provider: "linear",
    url: LINEAR_TOKEN_URL,
    clientId: params.config.LINEAR_CLIENT_ID,
    clientSecret: params.config.LINEAR_CLIENT_SECRET,
    grant: {
      grant_type: "authorization_code",
      code: params.code,
      redirect_uri: params.redirectUri,
    },
    fetch: params.fetch,
  });

  const grant = linearTokenGrantSchema.safeParse(response.body);

  if (!response.ok || !grant.success) {
    throw new Error(`linear did not grant access: ${response.status}`);
  }

  const organization = await params.createClient(grant.data.access_token).organization;

  return {
    externalId: organization.id,
    name: organization.name,
    workspace: organization.urlKey,
    credentials: toLinearCredentials(grant.data, params.now),
  };
};
