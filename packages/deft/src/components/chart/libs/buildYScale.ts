import { scaleLinear, scaleLog } from "d3-scale";

import type { ChartDatum } from "../types";

export interface BuildYScaleParams {
  data: ChartDatum[];
  domain?: [number, number];
  height: number;
  keys: string[];
  scale: "linear" | "log";
  stacked: boolean;
}

const NEUTRAL_LOG_DOMAIN: [number, number] = [1, 10];

export const buildYScale = (params: BuildYScaleParams) => {
  const values = params.data.map((datum) =>
    params.stacked
      ? params.keys.reduce((sum, key) => sum + (datum[key] ?? 0), 0)
      : Math.max(...params.keys.map((key) => datum[key] ?? 0)),
  );

  if (params.scale === "log") {
    if (params.domain) {
      return scaleLog().domain(params.domain).range([params.height, 0]).clamp(true);
    }

    const positives = params.data
      .flatMap((datum) => params.keys.map((key) => datum[key] ?? 0))
      .filter((value) => Number.isFinite(value) && value > 0);

    if (positives.length === 0) {
      return scaleLog().domain(NEUTRAL_LOG_DOMAIN).range([params.height, 0]).clamp(true);
    }

    const min = Math.min(...positives);
    const max = Math.max(
      ...positives,
      ...values.filter((value) => Number.isFinite(value) && value > 0),
    );

    return scaleLog()
      .domain(min === max ? [min, max * 10] : [min, max])
      .range([params.height, 0])
      .nice()
      .clamp(true);
  }

  if (params.domain) {
    return scaleLinear().domain(params.domain).range([params.height, 0]);
  }

  return scaleLinear()
    .domain([0, Math.max(...values.filter((value) => Number.isFinite(value)), 1)])
    .range([params.height, 0])
    .nice(2);
};
