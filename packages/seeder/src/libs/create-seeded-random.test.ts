import { describe, expect, it } from "vite-plus/test";

import { createSeededRandom } from "./create-seeded-random";

describe("createSeededRandom", () => {
  it("should repeat the same sequence when the seed is the same", () => {
    const first = createSeededRandom("v1.2.0");
    const second = createSeededRandom("v1.2.0");
    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it("should produce different sequences when seeds differ", () => {
    expect(createSeededRandom("v1.2.0")()).not.toEqual(createSeededRandom("v1.3.0")());
  });

  it("should stay within the unit interval", () => {
    const random = createSeededRandom("range");
    const values = Array.from({ length: 1000 }, () => random());
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});
