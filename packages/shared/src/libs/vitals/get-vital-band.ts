import { type WebVitalName, webVitalThresholds } from "../../schema";
import type { VitalBand } from "./types";

interface GetVitalBandParams {
  name: WebVitalName;
  value: number;
}

export const getVitalBand = (params: GetVitalBandParams): VitalBand => {
  const threshold = webVitalThresholds[params.name];

  if (params.value <= threshold.good) {
    return "good";
  }

  return params.value <= threshold.poor ? "needsImprovement" : "poor";
};
