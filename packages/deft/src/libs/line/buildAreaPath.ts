import { buildCurveRun } from "./buildCurveRun";
import { formatPosition } from "./formatPosition";
import type { LineCurve, LinePoint } from "./types";

interface BuildAreaPathParams {
  base: number;
  curve: LineCurve;
  points: readonly (LinePoint | null)[];
}

export const buildAreaPath = ({ base, curve, points }: BuildAreaPathParams) => {
  const run = buildCurveRun(points, curve);
  const first = run.points[0];
  const last = run.points.at(-1);

  if (!first || !last || run.points.length < 2) {
    return "";
  }

  return [
    `M${formatPosition({ x: first.x, y: base })}`,
    `L${formatPosition(first)}`,
    ...run.segments,
    `L${formatPosition({ x: last.x, y: base })}`,
    "Z",
  ].join(" ");
};
