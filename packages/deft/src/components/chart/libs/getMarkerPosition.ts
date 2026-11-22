import type { ChartDatum } from "../types";

interface GetMarkerPositionParams {
  align?: "center" | "start";
  data: readonly ChartDatum[];
  time: number;
}

export const getMarkerPosition = ({ align = "start", data, time }: GetMarkerPositionParams) => {
  const first = data[0];

  if (!first) {
    return null;
  }

  if (align === "center") {
    const index = data.findLastIndex((datum) => datum.time <= time);
    const datum = data[index];

    if (!datum) {
      return null;
    }

    const end =
      data[index + 1]?.time ?? datum.time + datum.time - (data[index - 1]?.time ?? datum.time);

    return time > end ? null : index + 0.5;
  }

  const step = (data[1]?.time ?? first.time) - first.time;

  if (step <= 0) {
    return time === first.time ? 0.5 : null;
  }

  const position = (time - first.time) / step;
  return position < 0 || position > data.length ? null : position;
};
