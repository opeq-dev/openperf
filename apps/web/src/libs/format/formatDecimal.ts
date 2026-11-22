import type { I18n } from "@lingui/core";

interface FormatDecimalParams {
  fractionDigits: number;
  i18n: I18n;
  value: number;
}

export const formatDecimal = (params: FormatDecimalParams) =>
  new Intl.NumberFormat(params.i18n.locale, {
    minimumFractionDigits: params.fractionDigits,
    maximumFractionDigits: params.fractionDigits,
  }).format(params.value);
