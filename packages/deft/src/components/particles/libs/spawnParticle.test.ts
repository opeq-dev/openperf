import { afterEach, describe, expect, it, vi } from "bun:test";

import { spawnParticle } from "./spawnParticle";

const rows = [
  { left: 1, right: 5, row: 2 },
  { left: 0, right: 7, row: 4 },
];

const mockRandom = (values: number[]) => {
  vi.spyOn(Math, "random").mockImplementation(() => values.shift() ?? 0);
};

describe("spawnParticle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { side: "left", randoms: [0.2, 0.2, 0.3, 0, 0.5, 0], expected: { edge: 1, row: 2, side: -1 } },
    { side: "right", randoms: [0.9, 0.9, 0.7, 0, 0.5, 0], expected: { edge: 7, row: 4, side: 1 } },
  ])("should start on the $side edge of the picked row", ({ randoms, expected }) => {
    mockRandom([...randoms]);

    expect(spawnParticle({ rows, travel: 0.5, wind: 10 })).toEqual({
      ...expected,
      reach: 1,
      slope: 0,
      speed: 1.5,
      travel: 0.5,
    });
  });

  it.each([
    { when: "the gust is long", wind: 10, gust: 1 - 1e-6, reach: 10 },
    { when: "the wind is weaker than one cell", wind: 0.5, gust: 0.9, reach: 1 },
  ])(
    "should limit the reach to $reach and scale the travel by it when $when",
    ({ wind, gust, reach }) => {
      mockRandom([0, 0, 0, gust, 0, 0]);

      expect(spawnParticle({ rows, travel: 0.5, wind })).toMatchObject({
        reach,
        travel: reach / 2,
      });
    },
  );

  it("should start from the first cell when the figure has no rows", () => {
    expect(spawnParticle({ rows: [], travel: 0, wind: 4 })).toMatchObject({ edge: 0, row: 0 });
  });
});
