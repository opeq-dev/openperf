import type { MarkDot } from "./types";

export const buildMarkDots = (grid: number[][], random: () => number): MarkDot[] => {
  return grid.flatMap((columns, row) => {
    const left = Math.min(...columns);
    const right = Math.max(...columns);

    return columns
      .map((column) => ({ column, depth: Math.min(column - left, right - column) }))
      .filter(({ depth }) => depth > 1 || random() < 0.7 + depth * 0.2)
      .map(({ column, depth }) => ({
        column,
        row,
        scale: depth > 1 ? 1 : 0.7 + random() * 0.3,
      }));
  });
};
