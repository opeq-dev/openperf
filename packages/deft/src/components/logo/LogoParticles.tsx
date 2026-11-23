import type { HTMLAttributes } from "react";

import { buildParticleFigure, Particles } from "../particles";
import { MARK_CELLS } from "./constants";
import { isInsideMark } from "./libs";

export interface LogoParticlesProps extends HTMLAttributes<HTMLDivElement> {}

const figure = buildParticleFigure({
  cells: MARK_CELLS,
  isInside: (column, row) => {
    return isInsideMark(((column + 0.5) / MARK_CELLS) * 40, ((row + 0.5) / MARK_CELLS) * 40);
  },
});

export const LogoParticles = (props: LogoParticlesProps) => (
  <Particles.Root data-slot="logo-particles" {...props} figure={figure} />
);
