import type { I18n, MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { ProjectColor } from "@/libs/api";

const projectColorLabels: Record<ProjectColor, MessageDescriptor> = {
  red: msg`Red`,
  orange: msg`Orange`,
  amber: msg`Amber`,
  green: msg`Green`,
  teal: msg`Teal`,
  blue: msg`Blue`,
  violet: msg`Violet`,
  pink: msg`Pink`,
};

export const getProjectColorLabel = (color: ProjectColor, i18n: I18n) =>
  i18n._(projectColorLabels[color]);
