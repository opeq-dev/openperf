import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { RELATIVE_UNITS } from "./constants";
import type { RelativeDisplay } from "./types";

interface FormatRelativeTimeParams {
  display: RelativeDisplay;
  elapsed: number;
  i18n: I18n;
}

export const formatRelativeTime = (params: FormatRelativeTimeParams) => {
  const distance = Math.abs(params.elapsed);
  const match = RELATIVE_UNITS.find((candidate) => distance >= candidate.size);

  if (!match) {
    return params.i18n._(msg`just now`);
  }

  return new Intl.RelativeTimeFormat(params.i18n.locale, {
    style: params.display === "relative" ? "short" : "long",
    numeric: "always",
  }).format(-Math.sign(params.elapsed) * Math.floor(distance / match.size), match.unit);
};
