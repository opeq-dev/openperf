import { useLingui } from "@lingui/react/macro";
import { Select, type SelectTriggerProps } from "@openperf/deft";

import { alertKindGroups, alertKinds } from "../constants";
import { type AlertRuleKind } from "../types";

interface AlertKindSelectProps extends Pick<SelectTriggerProps, "variant"> {
  disabled?: boolean;
  id: string;
  onValueChange: (value: AlertRuleKind) => void;
  value: AlertRuleKind;
}

export const AlertKindSelect = ({
  id,
  value,
  onValueChange,
  disabled,
  variant,
}: AlertKindSelectProps) => {
  const { i18n } = useLingui();

  return (
    <Select.Root
      disabled={disabled}
      items={alertKinds.map((item) => ({ value: item.kind, label: i18n._(item.label) }))}
      onValueChange={(next: AlertRuleKind | null) => next && onValueChange(next)}
      value={value}
    >
      <Select.Trigger className="w-full justify-between" id={id} variant={variant} />
      <Select.Content>
        {alertKindGroups.map((group) => (
          <Select.Group key={group.id}>
            <Select.GroupLabel>{i18n._(group.label)}</Select.GroupLabel>
            {alertKinds
              .filter((item) => item.group === group.id)
              .map((item) => (
                <Select.Item key={item.kind} value={item.kind}>
                  {i18n._(item.label)}
                </Select.Item>
              ))}
          </Select.Group>
        ))}
      </Select.Content>
    </Select.Root>
  );
};
