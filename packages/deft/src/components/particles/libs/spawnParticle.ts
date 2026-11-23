import type { FigureRow, Particle } from "./types";

export interface SpawnParticleParams {
  rows: FigureRow[];
  travel: number;
  wind: number;
}

export const spawnParticle = ({ rows, travel, wind }: SpawnParticleParams): Particle => {
  const line = rows[Math.floor(((Math.random() + Math.random()) / 2) * rows.length)];
  const side = Math.random() < 0.5 ? -1 : 1;
  const reach = Math.max(1, Math.min(wind, 1 - Math.log(1 - Math.random()) * wind * 0.16));

  return {
    edge: side < 0 ? (line?.left ?? 0) : (line?.right ?? 0),
    reach,
    row: line?.row ?? 0,
    side,
    slope: (Math.random() - 0.5) * 0.5,
    speed: 1.5 + Math.random() * 5,
    travel: travel * reach,
  };
};
