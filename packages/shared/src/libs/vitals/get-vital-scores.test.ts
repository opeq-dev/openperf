import { describe, expect, it } from "vite-plus/test";

import { getVitalScores } from "./get-vital-scores";

describe("getVitalScores", () => {
  it("should weight a vital and score it 0.9 on its good threshold", () => {
    const [score] = getVitalScores({ vitals: { lcp: { p75: 2500 } } });
    expect(score).toMatchObject({ name: "lcp", weight: 0.3 });
    expect(score?.score).toBeCloseTo(0.9, 2);
  });

  it("should score a vital 0.5 on its poor threshold", () => {
    expect(getVitalScores({ vitals: { inp: { p75: 500 } } })[0]?.score).toBeCloseTo(0.5, 2);
  });

  it("should give a perfect score when the p75 is zero", () => {
    expect(getVitalScores({ vitals: { cls: { p75: 0 } } })[0]?.score).toBe(1);
  });

  it("should list only the reported vitals in display order", () => {
    expect(
      getVitalScores({ vitals: { ttfb: { p75: 800 }, lcp: { p75: 2500 } } }).map(
        ({ name }) => name,
      ),
    ).toEqual(["lcp", "ttfb"]);
  });
});
