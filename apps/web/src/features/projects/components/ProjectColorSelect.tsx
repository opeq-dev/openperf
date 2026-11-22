import { useLingui } from "@lingui/react/macro";
import { Select, type SelectTriggerProps } from "@openperf/deft";

import { ProjectAvatar } from "@/components/project-avatar";
import { type ProjectColor, type ProjectSummary, zProjectColor } from "@/libs/api";

import { getProjectColorLabel } from "../libs";

interface ProjectColorSelectProps extends Pick<SelectTriggerProps, "variant"> {
  disabled?: boolean;
  id?: string;
  onValueChange: (next: ProjectColor) => void;
  project: Pick<ProjectSummary, "color" | "id" | "name" | "type">;
}

export const ProjectColorSelect = ({
  disabled,
  id,
  onValueChange,
  project,
  variant,
}: ProjectColorSelectProps) => {
  const { i18n } = useLingui();
  const items = zProjectColor.options.map((color) => ({
    value: color,
    label: getProjectColorLabel(color, i18n),
  }));

  return (
    <Select.Root
      disabled={disabled}
      items={items}
      onValueChange={(next: null | ProjectColor) => {
        if (next && next !== project.color) {
          onValueChange(next);
        }
      }}
      value={project.color}
    >
      <Select.Trigger
        className="w-full justify-between"
        id={id}
        media={<ProjectAvatar project={project} />}
        variant={variant}
      />
      <Select.Content>
        {items.map((item) => (
          <Select.Item
            key={item.value}
            media={<ProjectAvatar project={{ ...project, color: item.value }} />}
            value={item.value}
          >
            {item.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
};
