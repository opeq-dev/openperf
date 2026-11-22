import { BadRequestException, ServiceUnavailableException } from "@nestjs/common";
import { IntegrationError } from "@openperf/server/integrations";

import { buildApiError } from "../../../common/http";

export const toIntegrationHttpException = (error: unknown) => {
  if (!(error instanceof IntegrationError)) {
    return error;
  }

  if (error.kind === "permanent") {
    return new BadRequestException(
      buildApiError("INTEGRATION_CREDENTIALS_REJECTED", error.message),
    );
  }

  if (error.kind === "rejected") {
    return new BadRequestException(buildApiError("INTEGRATION_REQUEST_REJECTED", error.message));
  }

  return new ServiceUnavailableException(
    buildApiError(
      error.kind === "rate_limited" ? "INTEGRATION_RATE_LIMITED" : "INTEGRATION_UNAVAILABLE",
      error.message,
    ),
  );
};
