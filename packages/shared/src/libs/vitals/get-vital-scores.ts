import { clamp } from "radashi";

import { webVitalThresholds } from "../../schema";
import { vitalDisplayOrder, vitalWeights } from "./constants";
import type { VitalP75Metrics, VitalScore } from "./types";

const INVERSE_ERFC_ONE_FIFTH = 0.9061938024368232;

const computeErf = (x: number) => {
  const sign = x < 0 ? -1 : 1;
  const absolute = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * absolute);

  const polynomial =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;

  return sign * (1 - polynomial * Math.exp(-absolute * absolute));
};

interface ComputeLogNormalScoreParams {
  good: number;
  poor: number;
  value: number;
}

const computeLogNormalScore = (params: ComputeLogNormalScoreParams) => {
  if (params.value <= 0) {
    return 1;
  }

  const standardized =
    (Math.log(Math.max(Number.MIN_VALUE, params.value / params.poor)) * INVERSE_ERFC_ONE_FIFTH) /
    -Math.log(Math.max(Number.MIN_VALUE, params.good / params.poor));

  return clamp((1 - computeErf(standardized)) / 2, 0, 1);
};

interface GetVitalScoresParams {
  vitals: VitalP75Metrics;
}

export const getVitalScores = (params: GetVitalScoresParams): VitalScore[] =>
  vitalDisplayOrder.flatMap((name) => {
    const metric = params.vitals[name];

    return metric
      ? [
          {
            name,
            weight: vitalWeights[name],
            score: computeLogNormalScore({ value: metric.p75, ...webVitalThresholds[name] }),
          },
        ]
      : [];
  });
