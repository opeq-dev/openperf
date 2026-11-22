import { describe, expect, it } from "vite-plus/test";

import { pickAllOrNone } from "./pick-all-or-none";

describe("pickAllOrNone", () => {
  it("should return the env when every key is set", () => {
    expect(pickAllOrNone({ A: "a", B: "b" }, ["A", "B"])).toEqual({ A: "a", B: "b" });
  });

  it("should return null when no key is set", () => {
    expect(pickAllOrNone({}, ["A", "B"])).toBeNull();
  });

  it("should throw when only some keys are set", () => {
    expect(() => pickAllOrNone({ A: "a" }, ["A", "B", "C"])).toThrow(
      "A, B, and C must be set together",
    );
  });
});
