import type { I18n } from "@lingui/core";

import type { ReplaySummary } from "@/libs/api";

export const formatViewport = ({ height, width }: ReplaySummary["viewport"], i18n: I18n) => {
  const format = new Intl.NumberFormat(i18n.locale, { useGrouping: false });

  return `${format.format(width)} × ${format.format(height)}`;
};
