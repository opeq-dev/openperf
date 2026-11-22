import type { I18n } from "@lingui/core";

interface FormatSignedParams {
  format: (value: number) => string;
  i18n: I18n;
  value: number;
}

export const formatSigned = (params: FormatSignedParams) => {
  const sign = new Intl.NumberFormat(params.i18n.locale, { signDisplay: "exceptZero" })
    .formatToParts(params.value)
    .find((part) => part.type === "plusSign" || part.type === "minusSign");

  return `${sign?.value ?? ""}${params.format(Math.abs(params.value))}`;
};
