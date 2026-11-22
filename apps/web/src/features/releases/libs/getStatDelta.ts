import type { I18n } from "@lingui/core";

import { formatSigned } from "@/libs/format";

interface GetStatDeltaParams {
  current: number;
  format: (value: number) => string;
  i18n: I18n;
  lowerIsBetter: boolean;
  previous: null | number | undefined;
}

export const getStatDelta = (params: GetStatDeltaParams) => {
  if (
    params.previous === null ||
    params.previous === undefined ||
    params.format(params.current) === params.format(params.previous)
  ) {
    return undefined;
  }

  const change = params.current - params.previous;

  return {
    text: formatSigned({ value: change, format: params.format, i18n: params.i18n }),
    worse: params.lowerIsBetter ? change > 0 : change < 0,
  };
};
