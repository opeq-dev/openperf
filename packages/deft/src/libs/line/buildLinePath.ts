import { buildCurveRun } from "./buildCurveRun";
import { formatPosition } from "./formatPosition";
import type { LineCurve, LinePoint } from "./types";

interface BuildLinePathParams {
  curve: LineCurve;
  from?: number;
  points: readonly (LinePoint | null)[];
  to?: number;
}

export const buildLinePath = ({
  curve,
  from = 0,
  points,
  to = points.length - 1,
}: BuildLinePathParams) => {
  const run = buildCurveRun(points, curve);
  const first = run.indices.findIndex((index) => index >= from);
  const last = run.indices.findLastIndex((index) => index <= to);
  const start = run.points[first];

  if (first === -1 || last < first || !start) {
    return "";
  }

  const position = formatPosition(start);
  const segments = run.segments.slice(first, last);

  return [`M${position}`, ...(segments.length > 0 ? segments : [`L${position}`])].join(" ");
};
