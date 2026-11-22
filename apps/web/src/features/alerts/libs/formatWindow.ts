import type { I18n } from "@lingui/core";

interface FormatWindowParams {
  i18n: I18n;
  minutes: number;
}

export const formatWindow = ({ minutes, i18n }: FormatWindowParams) =>
  new Intl.NumberFormat(i18n.locale, {
    style: "unit",
    unit: minutes % 60 === 0 ? "hour" : "minute",
    unitDisplay: "short",
  }).format(minutes % 60 === 0 ? minutes / 60 : minutes);
