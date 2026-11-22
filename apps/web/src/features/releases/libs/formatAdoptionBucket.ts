import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { ADOPTION_BUCKET_HOURS } from "../constants";

interface FormatAdoptionBucketParams {
  hour: number;
  i18n: I18n;
}

export const formatAdoptionBucket = (params: FormatAdoptionBucketParams) => {
  const hours = new Intl.NumberFormat(params.i18n.locale, {
    style: "unit",
    unit: "hour",
    unitDisplay: "short",
  }).formatRange(params.hour, params.hour + ADOPTION_BUCKET_HOURS);

  return params.i18n._(msg`${hours} after release`);
};
