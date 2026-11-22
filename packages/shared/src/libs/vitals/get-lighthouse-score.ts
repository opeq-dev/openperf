import { sum } from "radashi";

import { getVitalScores } from "./get-vital-scores";
import type { VitalP75Metrics } from "./types";

interface GetLighthouseScoreParams {
  vitals: VitalP75Metrics;
}

export const getLighthouseScore = (params: GetLighthouseScoreParams): null | number => {
  const scores = getVitalScores(params);
  const weightSum = sum(scores, (item) => item.weight);

  return weightSum === 0
    ? null
    : Math.round((sum(scores, (item) => item.weight * item.score) / weightSum) * 100);
};
