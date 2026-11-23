import { type HTMLAttributes, useEffect, useRef } from "react";

import { cn } from "../../libs/tailwind";
import {
  advanceParticles,
  buildParticleScene,
  drawParticleScene,
  type ParticleFigure,
} from "./libs";

export interface ParticlesRootProps extends HTMLAttributes<HTMLDivElement> {
  figure: ParticleFigure;
}

export const ParticlesRoot = ({ className, figure, ...props }: ParticlesRootProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return undefined;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    let scene = buildParticleScene({ canvas, context, figure });
    let start = 0;
    let previous = 0;
    let frame = 0;

    const tick = (time: number) => {
      start ||= time;
      scene = {
        ...scene,
        particles: advanceParticles({
          delta: Math.min(0.05, (time - (previous || time)) / 1000),
          rows: figure.rows,
          scene,
        }),
      };
      previous = time;
      drawParticleScene({ context, opacity: Math.min(1, (time - start) / 800), scene });
      frame = requestAnimationFrame(tick);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      context.fillStyle = getComputedStyle(canvas).color;
      previous = 0;

      if (motion.matches || canvas.closest("[data-reduce-motion]")) {
        drawParticleScene({ context, opacity: 1, scene });
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      scene = buildParticleScene({ canvas, context, figure });
      refresh();
    });
    const attributeObserver = new MutationObserver(refresh);

    resizeObserver.observe(canvas);
    attributeObserver.observe(document.documentElement, { attributes: true });
    motion.addEventListener("change", refresh);
    scheme.addEventListener("change", refresh);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      attributeObserver.disconnect();
      motion.removeEventListener("change", refresh);
      scheme.removeEventListener("change", refresh);
    };
  }, [figure]);

  return (
    <div
      aria-hidden={true}
      data-slot="particles"
      {...props}
      className={cn("relative text-accent", className)}
    >
      <svg
        className="absolute top-1/2 left-1/2 h-4/5 w-3/5 -translate-1/2 fill-current"
        viewBox={`${-figure.shiftX} ${-figure.shiftY} ${figure.cells} ${figure.cells}`}
      >
        {figure.dots.map(({ column, row, scale }) => (
          <circle cx={column + 0.5} cy={row + 0.5} key={`${column}:${row}`} r={0.38 * scale} />
        ))}
      </svg>
      <canvas className="absolute inset-0 size-full" ref={ref} />
    </div>
  );
};
