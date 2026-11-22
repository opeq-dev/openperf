import { scaleLinear } from "d3-scale";
import { createContext } from "react";

import type { ChartContextValue } from "./types";

export const ChartContext = createContext<ChartContextValue>({
  band: 0,
  curve: "monotone",
  data: [],
  height: 0,
  hoverIndex: null,
  setHoverIndex: () => {},
  stacked: false,
  width: 0,
  x: () => 0,
  y: scaleLinear(),
});
