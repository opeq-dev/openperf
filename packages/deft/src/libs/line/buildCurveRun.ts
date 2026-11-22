import { formatPosition } from "./formatPosition";
import { getMonotoneTangents } from "./getMonotoneTangents";
import type { CurveRun, LineCurve, LinePoint } from "./types";

const buildSegments = (points: readonly LinePoint[], curve: LineCurve) => {
  if (curve === "linear" || points.length < 2) {
    return points.slice(1).map((point) => `L${formatPosition(point)}`);
  }

  const tangents = getMonotoneTangents(points);

  return points.slice(1).map((end, index) => {
    const start = points[index] ?? end;
    const step = (end.x - start.x) / 3;
    const first = { x: start.x + step, y: start.y + step * (tangents[index] ?? 0) };
    const second = { x: end.x - step, y: end.y - step * (tangents[index + 1] ?? 0) };

    return `C${formatPosition(first)} ${formatPosition(second)} ${formatPosition(end)}`;
  });
};

export const buildCurveRun = (
  points: readonly (LinePoint | null)[],
  curve: LineCurve,
): CurveRun => {
  const present = points.flatMap((point, index) => (point ? [{ index, point }] : []));
  const runPoints = present.map((item) => item.point);

  return {
    indices: present.map((item) => item.index),
    points: runPoints,
    segments: buildSegments(runPoints, curve),
  };
};
