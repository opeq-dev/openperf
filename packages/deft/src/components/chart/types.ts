import type { ScaleLinear, ScaleLogarithmic } from "d3-scale";
import type { ReactNode } from "react";

import type { LineCurve } from "../../libs/line";

export interface ChartContextValue {
  band: number;
  curve: LineCurve;
  data: ChartDatum[];
  height: number;
  hoverIndex: null | number;
  setHoverIndex: (index: null | number) => void;
  stacked: boolean;
  width: number;
  x: (index: number) => number;
  y: ScaleLinear<number, number> | ScaleLogarithmic<number, number>;
}

export interface ChartDatum {
  [key: string]: null | number;
  time: number;
}

export interface ChartSeries {
  className: string;
  key: string;
  label: ReactNode;
}
