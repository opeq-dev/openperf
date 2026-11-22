import type { LinePoint } from "./types";

const getSign = (value: number) => (value < 0 ? -1 : 1);

export const getMonotoneTangents = (points: readonly LinePoint[]): number[] => {
  const slopes = points.slice(1).map((point, index) => {
    const previous = points[index] ?? point;
    return (point.y - previous.y) / (point.x - previous.x);
  });

  if (slopes.length === 1) {
    return [slopes[0] ?? 0, slopes[0] ?? 0];
  }

  const inner = slopes.slice(1).map((after, index) => {
    const before = slopes[index] ?? 0;
    const left = (points[index + 1]?.x ?? 0) - (points[index]?.x ?? 0);
    const right = (points[index + 2]?.x ?? 0) - (points[index + 1]?.x ?? 0);
    const blended = (before * right + after * left) / (left + right);

    return (
      (getSign(before) + getSign(after)) *
      Math.min(Math.abs(before), Math.abs(after), 0.5 * Math.abs(blended))
    );
  });

  return [
    (3 * (slopes[0] ?? 0) - (inner[0] ?? 0)) / 2,
    ...inner,
    (3 * (slopes.at(-1) ?? 0) - (inner.at(-1) ?? 0)) / 2,
  ];
};
