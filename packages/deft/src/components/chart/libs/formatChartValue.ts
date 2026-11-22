import type { ReactNode } from "react";

export const formatChartValue = (
  value: null | number | undefined,
  format: (value: number) => ReactNode,
) => (typeof value === "number" ? format(value) : "—");
