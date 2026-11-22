import { faker } from "@faker-js/faker/locale/en";
import { type WebVitalName, webVitalNames, webVitalThresholds } from "@openperf/shared";

import type { VitalWeights } from "./types";

const vitalMinimums: Record<WebVitalName, number> = {
  lcp: 300,
  fcp: 80,
  cls: 0,
  inp: 20,
  ttfb: 40,
};

const POOR_CEILING_FACTOR = 2.2;

export const createVitalMeasurements = (weights: VitalWeights): Record<string, number> =>
  Object.fromEntries(
    webVitalNames.map((name) => {
      const threshold = webVitalThresholds[name];

      const value = faker.number.float(
        faker.helpers.weightedArrayElement([
          { weight: weights.good, value: { min: vitalMinimums[name], max: threshold.good } },
          { weight: weights.fair, value: { min: threshold.good, max: threshold.poor } },
          {
            weight: weights.poor,
            value: { min: threshold.poor, max: threshold.poor * POOR_CEILING_FACTOR },
          },
        ]),
      );

      return [name, name === "cls" ? Number(value.toFixed(3)) : Math.round(value)];
    }),
  );
