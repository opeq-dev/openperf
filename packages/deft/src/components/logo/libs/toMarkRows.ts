import type { MarkRow } from "./types";

export const toMarkRows = (grid: number[][]): MarkRow[] => {
  return grid.flatMap((columns, row) => {
    return columns.length > 0
      ? [{ left: Math.min(...columns), right: Math.max(...columns), row }]
      : [];
  });
};
