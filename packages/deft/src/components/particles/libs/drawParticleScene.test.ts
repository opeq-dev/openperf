import { describe, expect, it } from "bun:test";

import { createFakeCanvasContext } from "../../../testing";
import { drawParticleScene } from "./drawParticleScene";
import type { Particle } from "./types";

const particle: Particle = {
  edge: 49,
  reach: 4,
  row: 10,
  side: 1,
  slope: 0.5,
  speed: 1,
  travel: 0,
};

const draw = (particles: Particle[]) => {
  const fake = createFakeCanvasContext();
  drawParticleScene({
    context: fake.context,
    opacity: 0.5,
    scene: {
      height: 300,
      originX: 0,
      originY: 0,
      particles,
      pitch: 10,
      width: 1000,
      wind: 4,
    },
  });
  return fake;
};

describe("drawParticleScene", () => {
  it("should clear the canvas and draw one dot per particle", () => {
    const { arc, beginPath, clearRect } = draw([particle, { ...particle, row: 20 }]);

    expect(clearRect.mock.calls).toEqual([[0, 0, 1000, 300]]);
    expect(beginPath).toHaveBeenCalledTimes(2);
    expect(arc.mock.calls.map(([x, y]) => [x, y])).toEqual([
      [505, 105],
      [505, 205],
    ]);
  });

  it("should fade, shrink and drift a dot along its slope as it travels", () => {
    const { alphas, arc } = draw([particle, { ...particle, travel: 2 }]);

    const [start, halfway] = arc.mock.calls;

    expect(alphas).toEqual([0.5, 0.25]);
    expect([halfway?.[0], halfway?.[1]]).toEqual([525, 115]);
    expect((halfway?.[2] ?? 0) / (start?.[2] ?? 1)).toBeCloseTo(0.725);
  });

  it("should hide a dot that leaves the canvas", () => {
    const { alphas } = draw([{ ...particle, edge: 0, side: -1 }]);

    expect(alphas).toEqual([0]);
  });
});
