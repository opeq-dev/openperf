import { scaleLinear } from "d3-scale";

export interface GetWaterfallTicksParams {
  duration: number;
  width: number;
}

export const getWaterfallTicks = ({ duration, width }: GetWaterfallTicksParams) => {
  if (width <= 0) {
    return [];
  }

  if (duration <= 0) {
    return [0];
  }

  const count = Math.min(Math.max(Math.floor(width / 72), 1), 6);

  if (count === 1) {
    return width >= 96 && duration > 0 ? [0, duration] : [0];
  }

  return scaleLinear()
    .domain([0, duration])
    .ticks(count)
    .filter((tick) => tick <= duration * 0.92);
};
