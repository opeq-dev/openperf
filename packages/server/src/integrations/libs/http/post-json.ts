import type { IntegrationProvider } from "../../../platform/postgres";
import type { Fetcher } from "../../types";
import { sendRequest } from "./send-request";

interface PostJsonParams {
  body: unknown;
  fetch: Fetcher;
  headers?: Record<string, string>;
  provider: IntegrationProvider;
  url: string;
}

export const postJson = async (params: PostJsonParams) => {
  const response = await sendRequest({
    fetch: params.fetch,
    provider: params.provider,
    url: params.url,
    init: {
      method: "POST",
      headers: { "content-type": "application/json", ...params.headers },
      body: JSON.stringify(params.body),
    },
  });

  return { status: response.status, headers: response.headers, text: await response.text() };
};
