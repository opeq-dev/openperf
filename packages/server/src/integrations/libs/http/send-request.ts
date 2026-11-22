import type { IntegrationProvider } from "../../../platform/postgres";
import { HTTP_TIMEOUT_MS } from "../../constants";
import { IntegrationError } from "../../integration-error";
import type { Fetcher } from "../../types";

interface SendRequestParams {
  fetch: Fetcher;
  init: RequestInit;
  provider: IntegrationProvider;
  url: string;
}

export const sendRequest = async (params: SendRequestParams) => {
  try {
    return await params.fetch(params.url, {
      ...params.init,
      signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
    });
  } catch (error) {
    throw new IntegrationError(
      "retryable",
      `${params.provider} is unreachable: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
