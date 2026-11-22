import type { WebVitalName } from "@openperf/shared";

export const buildVitalP75Columns = (names: readonly WebVitalName[]) => {
  return names.map((name) => `quantileTDigestMerge(0.75)(${name}_state) AS ${name}_p75`).join(", ");
};
