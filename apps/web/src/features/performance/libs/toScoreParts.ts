import { getVitalScores, type VitalP75Metrics, type WebVitalName } from "@openperf/shared";
import { sum } from "radashi";

export const toScoreParts = (vitals: VitalP75Metrics): Partial<Record<WebVitalName, number>> => {
  const scores = getVitalScores({ vitals });
  const weights = sum(scores, (item) => item.weight);

  return Object.fromEntries(
    scores.map((item) => [item.name, ((item.weight * item.score) / weights) * 100]),
  );
};
