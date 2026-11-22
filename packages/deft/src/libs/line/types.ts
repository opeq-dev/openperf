export interface CurveRun {
  indices: number[];
  points: LinePoint[];
  segments: string[];
}

export type LineCurve = "linear" | "monotone";

export interface LinePoint {
  x: number;
  y: number;
}
