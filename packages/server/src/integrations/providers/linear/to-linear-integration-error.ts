import {
  AuthenticationLinearError,
  ForbiddenLinearError,
  InvalidInputLinearError,
  LinearError,
  RatelimitedLinearError,
} from "@linear/sdk";

import { DEFAULT_RETRY_AFTER_SECONDS } from "../../constants";
import { IntegrationError } from "../../integration-error";

export const toLinearIntegrationError = (error: unknown) => {
  if (!(error instanceof LinearError)) {
    return error;
  }

  const message = `linear responded ${error.type ?? error.status ?? "with an error"}: ${error.errors?.[0]?.message ?? error.message}`;

  if (error instanceof RatelimitedLinearError) {
    return new IntegrationError(
      "rate_limited",
      message,
      error.retryAfter ?? DEFAULT_RETRY_AFTER_SECONDS,
    );
  }

  if (error instanceof AuthenticationLinearError) {
    return new IntegrationError("permanent", message);
  }

  if (error instanceof ForbiddenLinearError || error instanceof InvalidInputLinearError) {
    return new IntegrationError("rejected", message);
  }

  return new IntegrationError("retryable", message);
};
