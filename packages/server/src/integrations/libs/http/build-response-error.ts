import type { IntegrationProvider } from "../../../platform/postgres";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../../constants";
import { IntegrationError } from "../../integration-error";
import type { IntegrationErrorKind } from "../../types";

interface BuildResponseErrorParams {
  headers: Headers;
  permanent: boolean;
  provider: IntegrationProvider;
  reason?: string | undefined;
  retryAfterSeconds?: number | undefined;
  status: number;
  text: string;
}

const getKind = (params: BuildResponseErrorParams): IntegrationErrorKind => {
  if (params.status === 429) {
    return "rate_limited";
  }

  if (params.permanent) {
    return "permanent";
  }

  return params.status >= 400 && params.status < 500 ? "rejected" : "retryable";
};

const readRetryAfter = (params: BuildResponseErrorParams) => {
  const seconds = params.retryAfterSeconds ?? Number(params.headers.get("retry-after"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : DEFAULT_RETRY_AFTER_SECONDS;
};

export const buildResponseError = (params: BuildResponseErrorParams) => {
  const kind = getKind(params);

  return new IntegrationError(
    kind,
    `${params.provider} responded ${params.status}: ${params.reason ?? (params.text.slice(0, 200) || "no body")}`,
    kind === "rate_limited" ? readRetryAfter(params) : null,
  );
};
