import { spawnParticle } from "./spawnParticle";
import type { MarkRow, ParticleScene } from "./types";

export interface BuildParticleSceneParams {
  canvas: HTMLCanvasElement;
  cells: number;
  context: CanvasRenderingContext2D;
  rows: MarkRow[];
}

export const buildParticleScene = ({
  canvas,
  cells,
  context,
  rows,
}: BuildParticleSceneParams): ParticleScene => {
  const { height, width } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const size = Math.min(height * 0.8, width * 0.6);
  const pitch = size / cells;
  const originX = (width - size) / 2;
  const wind = originX / pitch;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  return {
    height,
    originX,
    originY: (height - size) / 2,
    particles: Array.from({ length: rows.length * 16 }, () => {
      return spawnParticle({ rows, travel: Math.random(), wind });
    }),
    pitch,
    width,
    wind,
  };
};
