import { describe, expect, it } from "vite-plus/test";

import { isInsideMark } from "./isInsideMark";

describe("isInsideMark", () => {
  it("should include the solid body of the mark", () => {
    expect(isInsideMark(4, 20)).toBe(true);
    expect(isInsideMark(20, 36)).toBe(true);
  });

  it("should exclude the round hole in the middle", () => {
    expect(isInsideMark(20, 20)).toBe(false);
  });

  it("should exclude the slot that runs to the top right corner", () => {
    expect(isInsideMark(34, 6)).toBe(false);
  });

  it("should exclude the diagonal cut beside the slot in the top right corner", () => {
    expect(isInsideMark(34.6, 0.8)).toBe(false);
    expect(isInsideMark(39.2, 5.4)).toBe(false);
  });

  it("should exclude points cut off by the rounded corners", () => {
    expect(isInsideMark(0.5, 0.5)).toBe(false);
    expect(isInsideMark(39.5, 39.5)).toBe(false);
  });
});
