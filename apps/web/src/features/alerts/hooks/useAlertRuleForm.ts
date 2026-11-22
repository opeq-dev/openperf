import { useState } from "react";

import { isSameAlertRule } from "../libs";
import { type AlertRuleFormValues } from "../types";

export const useAlertRuleForm = (initial: AlertRuleFormValues) => {
  const [form, setForm] = useState({ initial, values: initial });

  if (
    !isSameAlertRule(form.initial, initial) &&
    (isSameAlertRule(form.values, form.initial) || isSameAlertRule(form.values, initial))
  ) {
    setForm({ initial, values: initial });
  }

  return {
    values: form.values,
    dirty: !isSameAlertRule(form.values, form.initial),
    reset: () => setForm((previous) => ({ ...previous, values: previous.initial })),
    setValue: <Key extends keyof AlertRuleFormValues>(key: Key, value: AlertRuleFormValues[Key]) =>
      setForm((previous) => ({ ...previous, values: { ...previous.values, [key]: value } })),
  };
};

export type AlertRuleFormState = ReturnType<typeof useAlertRuleForm>;
