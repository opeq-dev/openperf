import type { I18n } from "@lingui/core";

import { DURATION_SCALES } from "./constants";

export const formatDuration = (milliseconds: number, i18n: I18n) => {
  const scale = DURATION_SCALES.find((item) => milliseconds >= item.size) ?? {
    unit: "millisecond",
    size: 1,
    fractionDigits: milliseconds === 0 ? 0 : 2,
  };

  return new Intl.NumberFormat(i18n.locale, {
    style: "unit",
    unit: scale.unit,
    unitDisplay: "short",
    minimumFractionDigits: scale.fractionDigits,
    maximumFractionDigits: scale.fractionDigits,
  }).format(milliseconds / scale.size);
};
