import { describe, expect, it } from "vite-plus/test";

import { toVitalMetrics } from "./to-vital-metrics";

describe("toVitalMetrics", () => {
  it("should turn band counts into shares of the total", () => {
    const vitals = toVitalMetrics({
      lcp_count: "4",
      lcp_p75: 2100,
      lcp_good: "2",
      lcp_fair: "1",
      lcp_poor: "1",
    });
    expect(vitals.lcp).toEqual({
      count: 4,
      p75: 2100,
      good: 0.5,
      needsImprovement: 0.25,
      poor: 0.25,
    });
  });

  it("should leave out vitals that were never measured", () => {
    expect(toVitalMetrics({ cls_count: "0", inp_count: null })).toEqual({});
  });

  it("should read a missing p75 as zero", () => {
    expect(toVitalMetrics({ ttfb_count: "1", ttfb_good: "1" }).ttfb?.p75).toBe(0);
  });
});
