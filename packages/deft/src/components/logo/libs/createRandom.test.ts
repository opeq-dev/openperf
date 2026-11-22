import { describe, expect, it } from "vite-plus/test";

import { createRandom } from "./createRandom";

describe("createRandom", () => {
  it("should repeat the same sequence for the same seed", () => {
    const first = createRandom(7);
    const second = createRandom(7);

    expect(Array.from({ length: 5 }, first)).toEqual(Array.from({ length: 5 }, second));
  });

  it("should return values between zero and one", () => {
    const random = createRandom(42);

    expect(Array.from({ length: 100 }, random).every((value) => value >= 0 && value < 1)).toBe(
      true,
    );
  });
});
