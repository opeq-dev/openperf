import { GraphqlResponseError } from "@octokit/graphql";
import { RequestError } from "@octokit/request-error";

import { DEFAULT_RETRY_AFTER_SECONDS } from "../../constants";
import { IntegrationError } from "../../integration-error";

const INSTALLATION_TOKEN_PATH = /\/app\/installations\/\d+\/access_tokens$/u;

const readRetryAfter = (error: RequestError, now: number) => {
  const retryAfter = Number(error.response?.headers["retry-after"]);

  if (retryAfter > 0) {
    return Math.ceil(retryAfter);
  }

  const resetAt = Number(error.response?.headers["x-ratelimit-reset"]);
  return resetAt > 0 ? Math.max(1, Math.ceil(resetAt - now / 1000)) : DEFAULT_RETRY_AFTER_SECONDS;
};

const isRateLimited = (error: RequestError) =>
  error.status === 429 ||
  (error.status === 403 &&
    (error.response?.headers["x-ratelimit-remaining"] === "0" ||
      error.response?.headers["retry-after"] !== undefined));

export const toGithubIntegrationError = (error: unknown, now = Date.now()) => {
  if (error instanceof GraphqlResponseError) {
    const [first] = error.errors ?? [];
    const message = `github responded ${first?.type ?? "with an error"}: ${first?.message ?? error.message}`;

    return first?.type === "RATE_LIMITED"
      ? new IntegrationError("rate_limited", message, DEFAULT_RETRY_AFTER_SECONDS)
      : new IntegrationError("rejected", message);
  }

  if (!(error instanceof RequestError)) {
    return error;
  }

  const message = `github responded ${error.status}: ${error.message}`;

  if (isRateLimited(error)) {
    return new IntegrationError("rate_limited", message, readRetryAfter(error, now));
  }

  if (error.status >= 500) {
    return new IntegrationError("retryable", message);
  }

  if (error.status === 401 || INSTALLATION_TOKEN_PATH.test(new URL(error.request.url).pathname)) {
    return new IntegrationError("permanent", message);
  }

  return new IntegrationError("rejected", message);
};
