import { afterEach, describe, expect, it, vi } from "bun:test";

import { createFakeCanvasContext } from "../../../testing";
import { buildParticleScene } from "./buildParticleScene";
import type { ParticleFigure } from "./types";

const figure: ParticleFigure = {
  cells: 10,
  dots: [],
  rows: [
    { left: 2, right: 6, row: 3 },
    { left: 1, right: 7, row: 4 },
  ],
  shiftX: 1,
  shiftY: -1,
};

const buildScene = (ratio: number) => {
  window.devicePixelRatio = ratio;
  const canvas = document.createElement("canvas");
  const { context, setTransform } = createFakeCanvasContext();
  vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 400, 200));

  return { canvas, scene: buildParticleScene({ canvas, context, figure }), setTransform };
};

describe("buildParticleScene", () => {
  afterEach(() => {
    window.devicePixelRatio = 1;
    vi.restoreAllMocks();
  });

  it("should fit the figure into the canvas and spawn sixteen particles per row", () => {
    const { scene } = buildScene(1);

    expect({ ...scene, particles: scene.particles.length }).toEqual({
      height: 200,
      originX: 136,
      originY: 4,
      particles: 32,
      pitch: 16,
      width: 400,
      wind: 7.5,
    });
  });

  it.each([
    { ratio: 2, width: 800, height: 400, scale: 2 },
    { ratio: 0, width: 400, height: 200, scale: 1 },
  ])(
    "should size the canvas buffer by a pixel ratio of $scale when the device reports $ratio",
    ({ ratio, width, height, scale }) => {
      const { canvas, setTransform } = buildScene(ratio);

      expect([canvas.width, canvas.height]).toEqual([width, height]);
      expect(setTransform.mock.calls).toEqual([[scale, 0, 0, scale, 0, 0]]);
    },
  );
});
