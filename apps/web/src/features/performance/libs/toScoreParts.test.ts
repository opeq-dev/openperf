import { describe, expect, it } from "bun:test";

import { getLighthouseScore } from "@openperf/shared";
import { sum } from "radashi";

import { toScoreParts } from "./toScoreParts";

describe("toScoreParts", () => {
  it("should split the score into parts that add up to it", () => {
    const vitals = {
      lcp: { p75: 3190 },
      inp: { p75: 336 },
      cls: { p75: 0.16 },
      fcp: { p75: 2340 },
    };
    const parts = toScoreParts(vitals);

    expect(Math.round(sum(Object.values(parts), (part) => part ?? 0))).toBe(
      getLighthouseScore({ vitals }) ?? -1,
    );
  });

  it("should give a vital without samples no part", () => {
    expect(toScoreParts({ lcp: { p75: 1000 } })).not.toHaveProperty("inp");
  });

  it("should return no parts without any vital", () => {
    expect(toScoreParts({})).toEqual({});
  });
});
