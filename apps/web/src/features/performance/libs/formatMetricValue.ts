import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { PerformanceUnit } from "@/libs/api";
import { formatDecimal, formatDuration, formatPercent } from "@/libs/format";

interface FormatMetricValueParams {
  i18n: I18n;
  unit: PerformanceUnit;
  value: number;
}

const RATE_DECIMALS_BELOW = 10;

const splitSuffix = (text: string, pattern: RegExp) => {
  const match = pattern.exec(text);
  return { amount: match?.[1] ?? text, unit: match?.[2] ?? "" };
};

interface MetricValueParts {
  amount: string;
  caption?: string;
  unit: string;
}

const formatters: Record<PerformanceUnit, (params: FormatMetricValueParams) => MetricValueParts> = {
  duration: ({ i18n, value }) => splitSuffix(formatDuration(value, i18n), /^(\S+)\s+(.+)$/u),
  percent: ({ i18n, value }) => splitSuffix(formatPercent(value, i18n), /^(.*?)\s?(%)$/u),
  rate: ({ i18n, value }) => ({
    amount: new Intl.NumberFormat(i18n.locale, {
      maximumFractionDigits: value < RATE_DECIMALS_BELOW ? 2 : 0,
    }).format(value),
    unit: i18n._(msg`rpm`),
  }),
  apdex: ({ i18n, value }) => ({
    amount: formatDecimal({ value, fractionDigits: 2, i18n }),
    unit: "",
  }),
  score: ({ i18n, value }) => ({
    amount: String(Math.round(value)),
    unit: "",
    caption: i18n._(msg`/ 100`),
  }),
  count: ({ i18n, value }) => ({
    amount: new Intl.NumberFormat(i18n.locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value),
    unit: "",
  }),
};

export const formatMetricValue = (params: FormatMetricValueParams) =>
  formatters[params.unit](params);
