import type { IntegrationProvider } from "../../../platform/postgres";
import type { Fetcher } from "../../types";
import { buildResponseError, sendRequest } from "../http";

interface RevokeOauthTokenParams {
  fetch: Fetcher;
  provider: IntegrationProvider;
  token: string;
  url: string;
}

export const revokeOauthToken = async (params: RevokeOauthTokenParams) => {
  const response = await sendRequest({
    fetch: params.fetch,
    provider: params.provider,
    url: params.url,
    init: {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: params.token }),
    },
  });

  if (!response.ok) {
    throw buildResponseError({
      provider: params.provider,
      status: response.status,
      headers: response.headers,
      text: await response.text(),
      permanent: false,
    });
  }
};
