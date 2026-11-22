import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { PerformanceUnit } from "@/libs/api";
import { formatDecimal } from "@/libs/format";

import { formatMetricText } from "./formatMetricText";

interface FormatMetricChangeParams {
  i18n: I18n;
  previous: null | number;
  unit: PerformanceUnit;
  value: null | number;
}

const FLAT_RATIO = 0.005;

const flatDifferences: Partial<Record<PerformanceUnit, number>> = {
  percent: 0.0005,
  apdex: 0.005,
  duration: 0.5,
  rate: 0.005,
};

interface FormatAmountParams {
  difference: number;
  i18n: I18n;
}

const getPointDigits = (points: number) => {
  if (points >= 10) {
    return 0;
  }

  return points >= 1 ? 1 : 2;
};

const amountFormatters: Record<PerformanceUnit, (params: FormatAmountParams) => string> = {
  percent: ({ difference, i18n }) => {
    const points = new Intl.NumberFormat(i18n.locale, {
      maximumFractionDigits: getPointDigits(difference * 100),
    }).format(difference * 100);
    return i18n._(msg`${points} pp`);
  },
  apdex: ({ difference, i18n }) => formatDecimal({ value: difference, fractionDigits: 2, i18n }),
  score: ({ difference, i18n }) => {
    const points = Math.round(difference);
    return i18n._(msg`${points} pts`);
  },
  count: ({ difference, i18n }) => formatMetricText({ i18n, unit: "count", value: difference }),
  duration: ({ difference, i18n }) =>
    formatMetricText({ i18n, unit: "duration", value: difference }),
  rate: ({ difference, i18n }) => formatMetricText({ i18n, unit: "rate", value: difference }),
};

export const formatMetricChange = (params: FormatMetricChangeParams): null | string => {
  const { previous, value } = params;

  if (value === null || previous === null) {
    return null;
  }

  if (
    Math.abs(value - previous) <= Math.abs(previous) * FLAT_RATIO ||
    Math.abs(value - previous) < (flatDifferences[params.unit] ?? 0)
  ) {
    return params.i18n._(msg`≈ no change`);
  }

  const amount = amountFormatters[params.unit]({
    difference: Math.abs(value - previous),
    i18n: params.i18n,
  });

  return value > previous ? `▲ ${amount}` : `▼ ${amount}`;
};
