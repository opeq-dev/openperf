import { describe, expect, it } from "bun:test";

import { getMaxShare } from "./getMaxShare";

describe("getMaxShare", () => {
  it("should pick the largest share", () => {
    expect(getMaxShare([0.2, 0.5, 0.1])).toBe(0.5);
  });

  it.each([[[]], [[0, 0]]])("should stay above zero for the shares %j", (shares) => {
    expect(getMaxShare(shares)).toBeGreaterThan(0);
  });
});
