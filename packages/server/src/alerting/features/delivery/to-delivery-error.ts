import { DEFAULT_RETRY_AFTER_SECONDS, IntegrationError } from "../../../integrations";
import { EmailDeliveryError } from "../../../platform/email";

export const toDeliveryError = (error: unknown) => {
  if (error instanceof IntegrationError) {
    return error;
  }

  if (error instanceof EmailDeliveryError) {
    if (error.status === 429) {
      return new IntegrationError("rate_limited", error.message, DEFAULT_RETRY_AFTER_SECONDS);
    }

    return new IntegrationError(error.status >= 500 ? "retryable" : "rejected", error.message);
  }

  return new IntegrationError("retryable", error instanceof Error ? error.message : String(error));
};
