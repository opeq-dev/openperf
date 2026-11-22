import type { I18n } from "@lingui/core";

import { memberRoleLabels } from "../constants";
import { toMemberRole } from "./toMemberRole";

export const getMemberRoleLabel = (value: null | string | undefined, i18n: I18n) => {
  const role = toMemberRole(value);
  return role ? i18n._(memberRoleLabels[role]) : (value ?? "");
};
