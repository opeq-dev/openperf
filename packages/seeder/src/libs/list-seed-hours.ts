import { sum } from "radashi";

import { HOUR_MS } from "./constants";
import type { SeedWindow } from "./resolve-window";

const diurnal = [
  0.32, 0.19, 0.12, 0.08, 0.06, 0.08, 0.15, 0.31, 0.55, 0.82, 0.99, 1.09, 1.13, 1.06, 1.01, 1.03,
  1.07, 1.01, 0.91, 0.81, 0.71, 0.59, 0.48, 0.38,
];

const diurnalMean = sum(diurnal) / 24;

export interface SeedHour {
  factor: number;
  start: Date;
}

export const listSeedHours = (window: SeedWindow): SeedHour[] =>
  Array.from(
    { length: Math.ceil((window.to.getTime() - window.from.getTime()) / HOUR_MS) },
    (_, index) => {
      const start = new Date(window.from.getTime() + index * HOUR_MS);
      const weekly = start.getDay() === 0 || start.getDay() === 6 ? 0.55 : 1;
      return { start, factor: ((diurnal[start.getHours()] ?? 1) / diurnalMean) * weekly };
    },
  );
