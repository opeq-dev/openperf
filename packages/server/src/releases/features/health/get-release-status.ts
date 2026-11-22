import {
  DEGRADED_RATIO,
  MIN_ERRORS_PER_K_INCREASE,
  MIN_FAILURE_RATE_INCREASE,
  REGRESSED_RATIO,
  STATUS_MIN_TRANSACTIONS,
} from "./constants";
import type { ReleaseRates } from "./release-rates-schema";
import type { ReleaseStatus } from "./release-status-schema";

interface GetReleaseStatusParams {
  current: ReleaseRates;
  previous: null | ReleaseRates;
}

interface HasGrownParams {
  current: ReleaseRates;
  previous: ReleaseRates;
  ratio: number;
}

const hasGrown = (params: HasGrownParams) =>
  (
    [
      { metric: "failureRate", minIncrease: MIN_FAILURE_RATE_INCREASE },
      { metric: "errorsPerK", minIncrease: MIN_ERRORS_PER_K_INCREASE },
    ] as const
  ).some(
    (growth) =>
      params.current[growth.metric] - params.previous[growth.metric] >= growth.minIncrease &&
      params.current[growth.metric] >= params.previous[growth.metric] * params.ratio,
  );

export const getReleaseStatus = ({ current, previous }: GetReleaseStatusParams): ReleaseStatus => {
  if (current.transactions < STATUS_MIN_TRANSACTIONS) {
    return "pending";
  }

  if (!previous || previous.transactions < STATUS_MIN_TRANSACTIONS) {
    return current.newIssues > 0 ? "degraded" : "healthy";
  }

  if (hasGrown({ current, previous, ratio: REGRESSED_RATIO })) {
    return "regressed";
  }

  return hasGrown({ current, previous, ratio: DEGRADED_RATIO }) || current.newIssues > 0
    ? "degraded"
    : "healthy";
};
