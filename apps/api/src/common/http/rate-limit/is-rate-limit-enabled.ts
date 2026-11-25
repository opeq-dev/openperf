import type { Environment } from "../../../config";

export const isRateLimitEnabled = (environment: Environment) =>
  environment.API_RATE_LIMIT_PER_MINUTE > 0 && environment.NODE_ENV !== "test";
