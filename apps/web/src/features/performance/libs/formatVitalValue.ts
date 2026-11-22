import type { I18n } from "@lingui/core";
import type { WebVitalName } from "@openperf/shared";

import { formatDecimal, formatDuration } from "@/libs/format";

interface FormatVitalValueParams {
  i18n: I18n;
  name: WebVitalName;
  value: number;
}

export const formatVitalValue = (params: FormatVitalValueParams) =>
  params.name === "cls"
    ? formatDecimal({ value: params.value, fractionDigits: 2, i18n: params.i18n })
    : formatDuration(params.value, params.i18n);
