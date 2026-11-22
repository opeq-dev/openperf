import type { WebVitalName } from "../../schema";

export const vitalDisplayOrder: readonly WebVitalName[] = ["lcp", "inp", "cls", "fcp", "ttfb"];

export const vitalWeights: Record<WebVitalName, number> = {
  lcp: 0.3,
  inp: 0.3,
  cls: 0.25,
  fcp: 0.1,
  ttfb: 0.05,
};
