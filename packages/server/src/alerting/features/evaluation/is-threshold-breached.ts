import type { AlertComparison } from "../../../platform/postgres";

interface IsThresholdBreachedParams {
  comparison: AlertComparison;
  threshold: number;
  value: number;
}

export const isThresholdBreached = (params: IsThresholdBreachedParams) =>
  params.comparison === "below" ? params.value < params.threshold : params.value > params.threshold;
