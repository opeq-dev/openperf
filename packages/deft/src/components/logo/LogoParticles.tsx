import { type HTMLAttributes, useEffect, useRef } from "react";

import { cn } from "../../libs/tailwind";
import { MARK_CELLS } from "./constants";
import {
  advanceParticles,
  buildMarkDots,
  buildParticleScene,
  createRandom,
  drawParticleScene,
  getMarkColumns,
  toMarkRows,
} from "./libs";

export interface LogoParticlesProps extends HTMLAttributes<HTMLDivElement> {}

const grid = getMarkColumns(MARK_CELLS);
const rows = toMarkRows(grid);
const dots = buildMarkDots(grid, createRandom(7));

export const LogoParticles = ({ className, ...props }: LogoParticlesProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return undefined;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    let scene = buildParticleScene({ canvas, cells: MARK_CELLS, context, rows });
    let start = 0;
    let previous = 0;
    let frame = 0;

    const tick = (time: number) => {
      start ||= time;
      scene = {
        ...scene,
        particles: advanceParticles({
          delta: Math.min(0.05, (time - (previous || time)) / 1000),
          rows,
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
      scene = buildParticleScene({ canvas, cells: MARK_CELLS, context, rows });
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
  }, []);

  return (
    <div
      {...props}
      aria-hidden={true}
      className={cn("relative text-accent", className)}
      data-slot="logo-particles"
    >
      <svg
        className="absolute top-1/2 left-1/2 h-4/5 w-3/5 -translate-1/2 fill-current"
        viewBox={`0 0 ${MARK_CELLS} ${MARK_CELLS}`}
      >
        {dots.map(({ column, row, scale }) => (
          <circle cx={column + 0.5} cy={row + 0.5} key={`${column}:${row}`} r={0.38 * scale} />
        ))}
      </svg>
      <canvas className="absolute inset-0 size-full" ref={ref} />
    </div>
  );
};
