import type { PerformanceMetric, PerformanceUnit } from "@/libs/api";

interface ToSeriesMetricParams {
  points: { timestamp: string; value: null | number }[];
  previous?: null | number;
  unit: PerformanceUnit;
  value: number;
}

export const toSeriesMetric = ({
  points,
  previous = null,
  unit,
  value,
}: ToSeriesMetricParams): PerformanceMetric => ({
  unit,
  value,
  previous,
  health: null,
  buckets: points.map((point) => ({ ...point, previous: null, health: null })),
});
