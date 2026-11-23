import { createRandom } from "./createRandom";
import type { ParticleFigure } from "./types";

export interface BuildParticleFigureParams {
  cells: number;
  isInside: (column: number, row: number) => boolean;
}

export const buildParticleFigure = ({
  cells,
  isInside,
}: BuildParticleFigureParams): ParticleFigure => {
  const random = createRandom(7);
  const indexes = Array.from({ length: cells }, (_, index) => index);
  const lines = indexes
    .map((row) => ({ columns: indexes.filter((column) => isInside(column, row)), row }))
    .filter(({ columns }) => columns.length > 0)
    .map(({ columns, row }) => {
      return { columns, left: Math.min(...columns), right: Math.max(...columns), row };
    });

  return {
    cells,
    dots: lines.flatMap(({ columns, left, right, row }) => {
      return columns
        .map((column) => ({ column, depth: Math.min(column - left, right - column) }))
        .filter(({ depth }) => depth > 1 || random() < 0.7 + depth * 0.2)
        .map(({ column, depth }) => ({
          column,
          row,
          scale: depth > 1 ? 1 : 0.7 + random() * 0.3,
        }));
    }),
    rows: lines.map(({ left, right, row }) => ({ left, right, row })),
    shiftX:
      (cells -
        1 -
        Math.min(...lines.map(({ left }) => left)) -
        Math.max(...lines.map(({ right }) => right))) /
      2,
    shiftY:
      (cells -
        1 -
        Math.min(...lines.map(({ row }) => row)) -
        Math.max(...lines.map(({ row }) => row))) /
      2,
  };
};
