import { useLingui } from "@lingui/react/macro";
import { Select, type SelectTriggerProps } from "@openperf/deft";

import { zProjectFramework } from "@/libs/api";

import { getProjectFrameworkLabel } from "../libs";

const NOT_SET = "";

interface ProjectFrameworkSelectProps extends Pick<SelectTriggerProps, "variant"> {
  disabled?: boolean;
  id?: string;
  onValueChange: (next: string) => void;
  value: string;
}

export const ProjectFrameworkSelect = ({
  value,
  onValueChange,
  disabled,
  id,
  variant,
}: ProjectFrameworkSelectProps) => {
  const { i18n, t } = useLingui();
  const items = [
    { value: NOT_SET, label: t`Not set` },
    ...zProjectFramework.options.map((item) => ({
      value: item,
      label: getProjectFrameworkLabel(item, i18n),
    })),
  ];

  return (
    <Select.Root
      disabled={disabled}
      items={items}
      onValueChange={(next: null | string) => {
        if (next !== null && next !== value) {
          onValueChange(next);
        }
      }}
      value={value}
    >
      <Select.Trigger className="w-full justify-between" id={id} variant={variant} />
      <Select.Content>
        {items.map((item) => (
          <Select.Item key={item.value} value={item.value}>
            {item.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
};
