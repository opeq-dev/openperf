import type { ParticleScene } from "./types";

export interface DrawParticleSceneParams {
  context: CanvasRenderingContext2D;
  opacity: number;
  scene: ParticleScene;
}

export const drawParticleScene = ({ context, opacity, scene }: DrawParticleSceneParams) => {
  const { originX, originY, pitch, width } = scene;
  const radius = pitch * 0.38;
  context.clearRect(0, 0, width, scene.height);
  scene.particles.forEach((particle) => {
    const step = Math.floor(particle.travel);
    const progress = particle.travel / particle.reach;
    const x = originX + (particle.edge + particle.side * (step + 1) + 0.5) * pitch;
    const y = originY + (particle.row + Math.round(step * particle.slope) + 0.5) * pitch;
    context.globalAlpha =
      opacity * (1 - progress) * Math.max(0, Math.min(1, Math.min(x, width - x) / (width * 0.08)));
    context.beginPath();
    context.arc(x, y, radius * (0.45 + 0.55 * (1 - progress)), 0, Math.PI * 2);
    context.fill();
  });
};
