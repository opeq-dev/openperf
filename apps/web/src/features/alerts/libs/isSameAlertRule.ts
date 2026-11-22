import { isEqual, omit } from "radashi";

import type { AlertRuleFormValues } from "../types";
import { toAlertRuleBody } from "./toAlertRuleBody";

export const isSameAlertRule = (left: AlertRuleFormValues, right: AlertRuleFormValues) => {
  const first = toAlertRuleBody(left);
  const second = toAlertRuleBody(right);

  return (
    isEqual(
      omit(first, ["environments", "integrationIds"]),
      omit(second, ["environments", "integrationIds"]),
    ) &&
    isEqual(left.environments.toSorted(), right.environments.toSorted()) &&
    isEqual(left.integrationIds.toSorted(), right.integrationIds.toSorted())
  );
};
