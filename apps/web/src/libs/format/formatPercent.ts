import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { MIN_VISIBLE_RATIO } from "./constants";

export const formatPercent = (ratio: number, i18n: I18n) => {
  const format = (value: number, fractionDigits: number) =>
    new Intl.NumberFormat(i18n.locale, {
      style: "percent",
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);

  if (ratio === 0) {
    return format(0, 0);
  }

  if (ratio < MIN_VISIBLE_RATIO) {
    const floor = format(MIN_VISIBLE_RATIO, 1);
    return i18n._(msg`<${floor}`);
  }

  return format(ratio, 1);
};
