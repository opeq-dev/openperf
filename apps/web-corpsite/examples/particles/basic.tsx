import { buildParticleFigure, Particles } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const FIGURE = buildParticleFigure({
  cells: 24,
  isInside: (column, row) => Math.hypot(column - 11.5, row - 11.5) <= 10,
});

export default function ParticlesBasic() {
  return (
    <Preview block={true}>
      <Particles.Root className="h-44 w-full" figure={FIGURE} />
    </Preview>
  );
}
