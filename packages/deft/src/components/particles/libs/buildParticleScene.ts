import { spawnParticle } from "./spawnParticle";
import type { ParticleFigure, ParticleScene } from "./types";

export interface BuildParticleSceneParams {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  figure: ParticleFigure;
}

export const buildParticleScene = ({
  canvas,
  context,
  figure,
}: BuildParticleSceneParams): ParticleScene => {
  const { height, width } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const size = Math.min(height * 0.8, width * 0.6);
  const pitch = size / figure.cells;
  const wind = (width - size) / 2 / pitch;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  return {
    height,
    originX: (width - size) / 2 + figure.shiftX * pitch,
    originY: (height - size) / 2 + figure.shiftY * pitch,
    particles: Array.from({ length: figure.rows.length * 16 }, () => {
      return spawnParticle({ rows: figure.rows, travel: Math.random(), wind });
    }),
    pitch,
    width,
    wind,
  };
};
