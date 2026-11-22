import type { WebVitalName } from "@openperf/shared";

export const buildVitalAggregates = (names: readonly WebVitalName[]) => {
  return names
    .map((name) => {
      return `
      sum(${name}_count) AS ${name}_count,
      quantileTDigestMerge(0.75)(${name}_state) AS ${name}_p75,
      sum(${name}_good) AS ${name}_good,
      sum(${name}_fair) AS ${name}_fair,
      sum(${name}_poor) AS ${name}_poor`;
    })
    .join(",");
};
