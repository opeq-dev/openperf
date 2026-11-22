import { useLingui } from "@lingui/react/macro";
import { List, Select } from "@openperf/deft";

import type { AlertRuleFormState } from "../../hooks";
import { formatWindow } from "../../libs";

const cooldownOptions = [0, 5, 15, 30, 60, 180, 1440] as const;

interface AlertRuleCooldownFieldProps {
  form: AlertRuleFormState;
  readOnly: boolean;
}

export const AlertRuleCooldownField = ({ form, readOnly }: AlertRuleCooldownFieldProps) => {
  const { t, i18n } = useLingui();

  const cooldowns = cooldownOptions.map((minutes) => ({
    value: String(minutes),
    label: minutes === 0 ? t`No cooldown` : formatWindow({ minutes, i18n }),
  }));

  return (
    <List.Field
      description={t`The shortest time between two notifications for the same alert.`}
      htmlFor="alert-cooldown"
      label={t`Cooldown`}
      layout="wrap"
    >
      <Select.Root
        disabled={readOnly}
        items={cooldowns}
        onValueChange={(next: null | string) =>
          next && form.setValue("cooldownMinutes", Number(next))
        }
        value={String(form.values.cooldownMinutes)}
      >
        <Select.Trigger className="w-full justify-between" id="alert-cooldown" variant="field" />
        <Select.Content>
          {cooldowns.map((item) => (
            <Select.Item key={item.value} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </List.Field>
  );
};
