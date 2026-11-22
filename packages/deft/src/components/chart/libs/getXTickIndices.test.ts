import { describe, expect, it } from "vite-plus/test";

import { getXTickIndices } from "./getXTickIndices";

describe("getXTickIndices", () => {
  it.each([
    [0, []],
    [1, [0]],
    [2, [0, 1]],
    [4, [0, 1, 2, 3]],
  ])("should return each index once for %i points under the tick limit", (count, expected) => {
    expect(getXTickIndices(count)).toEqual(expected);
  });

  it("should return at most five unique indices including both endpoints", () => {
    const indices = getXTickIndices(12);

    expect(indices).toHaveLength(5);
    expect(new Set(indices).size).toBe(5);
    expect(indices[0]).toBe(0);
    expect(indices.at(-1)).toBe(11);
  });
});
