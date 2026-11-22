import { Select } from "@openperf/deft";

interface AuditFilterSelectProps<TValue extends string> {
  items: readonly { label: string; value: TValue }[];
  label: string;
  onValueChange: (next: TValue) => void;
  value: TValue;
}

export const AuditFilterSelect = <TValue extends string>({
  items,
  label,
  onValueChange,
  value,
}: AuditFilterSelectProps<TValue>) => (
  <Select.Root
    items={items}
    onValueChange={(next: null | TValue) => {
      if (next) {
        onValueChange(next);
      }
    }}
    value={value}
  >
    <Select.Trigger aria-label={label} size="sm" />
    <Select.Content>
      {items.map((item) => (
        <Select.Item key={item.value} value={item.value}>
          {item.label}
        </Select.Item>
      ))}
    </Select.Content>
  </Select.Root>
);
