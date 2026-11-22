import type { IntegrationProvider } from "../../../platform/postgres";
import type { Fetcher } from "../../types";
import { readJson, sendRequest } from "../http";

type OauthGrant =
  | { code: string; grant_type: "authorization_code"; redirect_uri: string }
  | { grant_type: "refresh_token"; refresh_token: string };

interface RequestOauthTokenParams {
  clientId: string;
  clientSecret: string;
  fetch: Fetcher;
  grant: OauthGrant;
  provider: IntegrationProvider;
  url: string;
}

export const requestOauthToken = async (params: RequestOauthTokenParams) => {
  const response = await sendRequest({
    fetch: params.fetch,
    provider: params.provider,
    url: params.url,
    init: {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        ...params.grant,
        client_id: params.clientId,
        client_secret: params.clientSecret,
      }),
    },
  });

  return {
    ok: response.ok,
    status: response.status,
    headers: response.headers,
    body: readJson(await response.text()),
  };
};
