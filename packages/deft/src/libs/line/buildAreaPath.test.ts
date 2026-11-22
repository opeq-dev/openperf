import { describe, expect, it } from "vite-plus/test";

import { buildAreaPath } from "./buildAreaPath";

describe("buildAreaPath", () => {
  it("should close the area down to the base line across a missing value", () => {
    expect(
      buildAreaPath({
        base: 10,
        curve: "linear",
        points: [{ x: 0, y: 4 }, { x: 1, y: 2 }, null, { x: 3, y: 1 }, { x: 4, y: 5 }],
      }),
    ).toBe("M0,10 L0,4 L1,2 L3,1 L4,5 L4,10 Z");
  });

  it("should skip a lone point that has no area", () => {
    expect(buildAreaPath({ base: 10, curve: "monotone", points: [{ x: 0, y: 4 }, null] })).toBe("");
  });
});
