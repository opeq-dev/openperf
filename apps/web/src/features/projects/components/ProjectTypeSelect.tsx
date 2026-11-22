import { useLingui } from "@lingui/react/macro";
import { Select, type SelectTriggerProps } from "@openperf/deft";

import { type ProjectType, zProjectType } from "@/libs/api";

import { getProjectTypeLabel } from "../libs";

interface ProjectTypeSelectProps extends Pick<SelectTriggerProps, "variant"> {
  id?: string;
  onValueChange: (next: ProjectType) => void;
  value: ProjectType;
}

export const ProjectTypeSelect = ({
  id,
  value,
  onValueChange,
  variant,
}: ProjectTypeSelectProps) => {
  const { i18n } = useLingui();
  const items = zProjectType.options.map((item) => ({
    value: item,
    label: getProjectTypeLabel(item, i18n),
  }));

  return (
    <Select.Root
      items={items}
      onValueChange={(next: null | ProjectType) => {
        if (next && next !== value) {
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
