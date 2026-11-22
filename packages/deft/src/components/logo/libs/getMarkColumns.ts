import { isInsideMark } from "./isInsideMark";

export const getMarkColumns = (cells: number) => {
  const centers = Array.from({ length: cells }, (_, index) => ((index + 0.5) / cells) * 40);

  return centers.map((y) => {
    return centers.flatMap((x, column) => (isInsideMark(x, y) ? [column] : []));
  });
};
