import { describe, expect, it } from "vite-plus/test";

import { buildLinePath } from "./buildLinePath";

const monotonePoints = [
  { x: 0, y: 0 },
  { x: 3, y: 3 },
  { x: 6, y: 3 },
];

describe("buildLinePath", () => {
  it("should draw one continuous line when every point is present", () => {
    expect(
      buildLinePath({
        curve: "linear",
        points: [
          { x: 0, y: 4 },
          { x: 1, y: 2 },
          { x: 2, y: 3 },
        ],
      }),
    ).toBe("M0,4 L1,2 L2,3");
  });

  it("should bridge a missing value with the next point", () => {
    expect(
      buildLinePath({
        curve: "linear",
        points: [{ x: 0, y: 4 }, { x: 1, y: 2 }, null, { x: 3, y: 1 }, { x: 4, y: 5 }],
      }),
    ).toBe("M0,4 L1,2 L3,1 L4,5");
  });

  it("should draw a lone point between gaps as a dot", () => {
    expect(buildLinePath({ curve: "monotone", points: [null, { x: 1, y: 2 }, null] })).toBe(
      "M1,2 L1,2",
    );
  });

  it("should draw nothing when every point is missing", () => {
    expect(buildLinePath({ curve: "monotone", points: [null, null] })).toBe("");
  });

  it("should draw a monotone line as cubic segments through every point", () => {
    expect(buildLinePath({ curve: "monotone", points: monotonePoints })).toBe(
      "M0,0 C1,1.5 2,3 3,3 C4,3 5,3 6,3",
    );
  });

  it.each([
    { range: { from: 1 }, expected: "M3,3 C4,3 5,3 6,3" },
    { range: { to: 1 }, expected: "M0,0 C1,1.5 2,3 3,3" },
  ])("should draw only the $range part with the full line's curve", ({ range, expected }) => {
    expect(buildLinePath({ curve: "monotone", points: monotonePoints, ...range })).toBe(expected);
  });
});
