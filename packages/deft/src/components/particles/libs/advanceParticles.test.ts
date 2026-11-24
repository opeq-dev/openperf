import { describe, expect, it } from "bun:test";

import { advanceParticles } from "./advanceParticles";
import type { Particle } from "./types";

const particle: Particle = {
  edge: 5,
  reach: 4,
  row: 3,
  side: 1,
  slope: 0.1,
  speed: 2,
  travel: 1,
};

const rows = [{ left: 0, right: 9, row: 6 }];

const advance = (travel: number) => {
  return advanceParticles({
    delta: 0.5,
    rows,
    scene: {
      height: 100,
      originX: 0,
      originY: 0,
      particles: [{ ...particle, travel }],
      pitch: 10,
      width: 100,
      wind: 4,
    },
  });
};

describe("advanceParticles", () => {
  it("should move a particle by its speed over the elapsed time", () => {
    expect(advance(1)).toEqual([{ ...particle, travel: 2 }]);
  });

  it("should keep a particle that lands exactly on its reach", () => {
    expect(advance(3)).toEqual([{ ...particle, travel: 4 }]);
  });

  it("should respawn a particle at the start of a figure row once it passes its reach", () => {
    const [respawned] = advance(3.5);

    expect(respawned).toMatchObject({ row: 6, travel: 0 });
    expect([0, 9]).toContain(respawned?.edge ?? -1);
  });
});
