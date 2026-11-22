import type { I18n } from "@lingui/core";

import type { PerformanceUnit } from "@/libs/api";

import { formatMetricValue } from "./formatMetricValue";

interface FormatMetricTextParams {
  i18n: I18n;
  unit: PerformanceUnit;
  value: number;
}

export const formatMetricText = (params: FormatMetricTextParams) => {
  const { amount, unit } = formatMetricValue(params);
  return params.unit === "percent" ? `${amount}${unit}` : [amount, unit].filter(Boolean).join(" ");
};
