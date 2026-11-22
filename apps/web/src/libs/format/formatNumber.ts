import type { I18n } from "@lingui/core";

export const formatNumber = (value: number, i18n: I18n) =>
  new Intl.NumberFormat(i18n.locale, {
    notation: value >= 1_000_000 ? "compact" : "standard",
  }).format(value);
