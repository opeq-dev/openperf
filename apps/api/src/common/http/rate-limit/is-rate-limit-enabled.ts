import type { Environment } from "../../../config";

export const isRateLimitEnabled = (environment: Environment) =>
  environment.RATE_LIMIT_ENABLED && environment.NODE_ENV !== "test";
