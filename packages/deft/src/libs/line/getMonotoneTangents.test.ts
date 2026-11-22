import { describe, expect, it } from "vite-plus/test";

import { getMonotoneTangents } from "./getMonotoneTangents";

describe("getMonotoneTangents", () => {
  it("should flatten the curve at a peak so it never overshoots", () => {
    const [, peak] = getMonotoneTangents([
      { x: 0, y: 0 },
      { x: 1, y: 5 },
      { x: 2, y: 0 },
    ]);

    expect(peak).toBe(0);
  });

  it("should follow the slope of a straight line", () => {
    expect(
      getMonotoneTangents([
        { x: 0, y: 0 },
        { x: 1, y: 2 },
        { x: 2, y: 4 },
      ]),
    ).toEqual([2, 2, 2]);
  });

  it("should use the segment slope at both ends of a two-point line", () => {
    expect(
      getMonotoneTangents([
        { x: 0, y: 1 },
        { x: 2, y: 5 },
      ]),
    ).toEqual([2, 2]);
  });
});
