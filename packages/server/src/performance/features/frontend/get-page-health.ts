import { getVitalBand } from "@openperf/shared";

import { PAGE_VITALS } from "./constants";
import type { WebVitals } from "./web-vitals-schema";

export const getPageHealth = (vitals: WebVitals): "critical" | "degraded" | null => {
  const bands = new Set(
    PAGE_VITALS.flatMap((name) => {
      const vital = vitals[name];
      return vital ? [getVitalBand({ name, value: vital.p75 })] : [];
    }),
  );

  if (bands.has("poor")) {
    return "critical";
  }

  return bands.has("needsImprovement") ? "degraded" : null;
};
