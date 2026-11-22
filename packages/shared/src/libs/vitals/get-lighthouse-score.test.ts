import { describe, expect, it } from "vite-plus/test";

import { getLighthouseScore } from "./get-lighthouse-score";

describe("getLighthouseScore", () => {
  it.each([
    {
      name: "only the reported vitals",
      vitals: { lcp: { p75: 2500 }, inp: { p75: 500 } },
      score: 70,
    },
    { name: "no reported vital", vitals: {}, score: null },
  ])("should score $score for $name", ({ vitals, score }) => {
    expect(getLighthouseScore({ vitals })).toBe(score);
  });
});
