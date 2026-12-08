import { join } from "node:path";

import { MARK_CELLS } from "../../packages/deft/src/components/logo/constants";
import { isInsideMark } from "../../packages/deft/src/components/logo/libs";
import { buildParticleFigure } from "../../packages/deft/src/components/particles/libs";
import { createRandom } from "../../packages/deft/src/components/particles/libs/createRandom";

const WIDTH = 120;
const HEIGHT = 34;
const WIND = 44;
const PARTICLES = 380;
const STYLE = [
  ".p g{animation:x var(--d) var(--l) steps(var(--n)) infinite}",
  ".p circle{transform-box:fill-box;transform-origin:center;animation:f var(--d) var(--l) linear infinite,y var(--d) var(--l) steps(var(--m,1)) infinite}",
  "@keyframes x{to{transform:translateX(var(--x))}}",
  "@keyframes y{to{translate:0 var(--y,0)}}",
  "@keyframes f{to{opacity:0;scale:.45}}",
  "@media (prefers-reduced-motion:reduce){.p g,.p circle{animation-play-state:paused}}",
].join("");

const toFixed = (value: number) => String(Math.round(value * 100) / 100);

const figure = buildParticleFigure({
  cells: MARK_CELLS,
  isInside: (column, row) => {
    return isInsideMark(((column + 0.5) / MARK_CELLS) * 40, ((row + 0.5) / MARK_CELLS) * 40);
  },
});
const originX = (WIDTH - MARK_CELLS) / 2 + figure.shiftX;
const originY = (HEIGHT - MARK_CELLS) / 2 + figure.shiftY;
const random = createRandom(11);

const dots = figure.dots
  .map(({ column, row, scale }) => {
    return `<circle cx="${toFixed(originX + column + 0.5)}" cy="${toFixed(originY + row + 0.5)}" r="${toFixed(0.38 * scale)}"/>`;
  })
  .join("");

const particles = Array.from({ length: PARTICLES }, () => {
  const line = figure.rows[Math.floor(((random() + random()) / 2) * figure.rows.length)];
  const side = random() < 0.5 ? -1 : 1;
  const reach = Math.max(1, Math.min(WIND, 1 - Math.log(1 - random()) * WIND * 0.16));
  const drift = Math.round(Math.floor(reach) * (random() - 0.5) * 0.5);
  const duration = reach / (1.5 + random() * 5);
  const style = [
    `--d:${toFixed(duration)}s`,
    `--l:${toFixed(-random() * duration)}s`,
    `--x:${side * (Math.floor(reach) + 1)}px`,
    `--n:${Math.floor(reach) + 1}`,
    ...(drift === 0 ? [] : [`--y:${drift + Math.sign(drift)}px`, `--m:${Math.abs(drift) + 1}`]),
  ].join(";");
  return `<g style="${style}"><circle cx="${toFixed(originX + (side < 0 ? (line?.left ?? 0) : (line?.right ?? 0)) + side + 0.5)}" cy="${toFixed(originY + (line?.row ?? 0) + 0.5)}" r=".38"/></g>`;
}).join("");

await Promise.all(
  [
    { fill: "#4a5fa1", theme: "light" },
    { fill: "#9cb6ff", theme: "dark" },
  ].map(({ fill, theme }) => {
    return Bun.write(
      join(import.meta.dir, `../../.github/assets/openperf-banner-${theme}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="${fill}"><style>${STYLE}</style><g>${dots}</g><g class="p">${particles}</g></svg>\n`,
    );
  }),
);
