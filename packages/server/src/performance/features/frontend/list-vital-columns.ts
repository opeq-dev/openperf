import type { WebVitalName } from "@openperf/shared";

const vitalParts = ["count", "good", "fair", "poor", "state"];

export const listVitalColumns = (names: readonly WebVitalName[]) => {
  return names.flatMap((name) => vitalParts.map((part) => `${name}_${part}`));
};
