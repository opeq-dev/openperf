import type { LinePoint } from "./types";

const round = (value: number) => Math.round(value * 100) / 100;

export const formatPosition = (point: LinePoint) => `${round(point.x)},${round(point.y)}`;
