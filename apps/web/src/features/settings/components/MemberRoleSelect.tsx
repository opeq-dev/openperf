import { useLingui } from "@lingui/react/macro";
import { Select, type SelectTriggerProps } from "@openperf/deft";
import { type MemberRole, memberRoles } from "@openperf/shared";

import { memberRoleLabels } from "../constants";

interface MemberRoleSelectProps extends Pick<SelectTriggerProps, "size" | "variant"> {
  allowOwner: boolean;
  className?: string;
  id?: string;
  onValueChange: (next: MemberRole) => void;
  value: MemberRole;
}

export const MemberRoleSelect = ({
  value,
  allowOwner,
  onValueChange,
  className,
  id,
  size,
  variant,
}: MemberRoleSelectProps) => {
  const { i18n } = useLingui();
  const items = memberRoles
    .filter((role) => allowOwner || role !== "owner")
    .map((role) => ({ value: role, label: i18n._(memberRoleLabels[role]) }));

  return (
    <Select.Root
      items={items}
      onValueChange={(next: MemberRole | null) => {
        if (next && next !== value) {
          onValueChange(next);
        }
      }}
      value={value}
    >
      <Select.Trigger className={className} id={id} size={size} variant={variant} />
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
