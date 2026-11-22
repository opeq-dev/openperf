import type { I18n } from "@lingui/core";

import { formatDecimal } from "@/libs/format";

export const formatErrorsPerK = (value: number, i18n: I18n) =>
  formatDecimal({ value, fractionDigits: 1, i18n });
