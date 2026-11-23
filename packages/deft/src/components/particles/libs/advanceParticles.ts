import { spawnParticle } from "./spawnParticle";
import type { FigureRow, Particle, ParticleScene } from "./types";

export interface AdvanceParticlesParams {
  delta: number;
  rows: FigureRow[];
  scene: ParticleScene;
}

export const advanceParticles = ({ delta, rows, scene }: AdvanceParticlesParams): Particle[] => {
  return scene.particles.map((particle) => {
    const travel = particle.travel + particle.speed * delta;
    return travel > particle.reach
      ? spawnParticle({ rows, travel: 0, wind: scene.wind })
      : { ...particle, travel };
  });
};
