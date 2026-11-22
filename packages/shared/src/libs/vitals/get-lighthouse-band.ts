import type { VitalBand } from "./types";

export const getLighthouseBand = (score: number): VitalBand => {
  if (score >= 90) {
    return "good";
  }

  return score >= 50 ? "needsImprovement" : "poor";
};
