import { IntegrationError } from "../../integration-error";
import { buildResponseError } from "../../libs/http";
import { requestOauthToken } from "../../libs/oauth";
import type { Fetcher } from "../../types";
import type { LinearConfig } from "./config";
import { LINEAR_TOKEN_URL, type LinearCredentials, linearTokenGrantSchema } from "./constants";
import { toLinearCredentials } from "./to-linear-credentials";

interface RefreshLinearCredentialsParams {
  config: LinearConfig;
  credentials: LinearCredentials;
  fetch: Fetcher;
  now: Date;
}

export const refreshLinearCredentials = async (params: RefreshLinearCredentialsParams) => {
  if (Date.parse(params.credentials.expiresAt) - 60_000 > params.now.getTime()) {
    return null;
  }

  const response = await requestOauthToken({
    provider: "linear",
    url: LINEAR_TOKEN_URL,
    clientId: params.config.LINEAR_CLIENT_ID,
    clientSecret: params.config.LINEAR_CLIENT_SECRET,
    grant: { grant_type: "refresh_token", refresh_token: params.credentials.refreshToken },
    fetch: params.fetch,
  });

  if (response.status === 429 || response.status >= 500) {
    throw buildResponseError({
      ...response,
      provider: "linear",
      text: "",
      permanent: false,
      reason: "token refresh failed",
    });
  }

  const grant = linearTokenGrantSchema.safeParse(response.body);

  if (!response.ok || !grant.success) {
    throw new IntegrationError("permanent", "linear rejected the refresh token");
  }

  return toLinearCredentials(grant.data, params.now);
};
