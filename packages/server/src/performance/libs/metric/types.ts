export interface HealthRule {
  better: "higher" | "lower" | "none";
  critical?: (value: number) => boolean;
  degraded?: (value: number) => boolean;
  floor?: number;
}

export interface MetricPeriod {
  series: { timestamp: string; value: null | number }[];
  value: null | number;
}
