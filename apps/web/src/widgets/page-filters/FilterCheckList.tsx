import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Checkbox, Property, ScrollArea } from "@openperf/deft";
import { toggle } from "radashi";
import type { ReactNode } from "react";

import { cn } from "@/libs/tailwind";

interface FilterCheckListItem {
  icon?: ReactNode;
  label: string;
  value: string;
}

interface FilterCheckListProps {
  heading: string;
  items: FilterCheckListItem[];
  onChange: (values: string[]) => void;
  selected: string[];
}

export const FilterCheckList = ({ heading, items, onChange, selected }: FilterCheckListProps) => {
  const { t } = useLingui();
  const values = items.map((item) => item.value);
  const checked = selected.length > 0 ? selected : values;
  const update = (next: string[]) =>
    onChange(values.every((value) => next.includes(value)) ? [] : next);

  return (
    <Property.Section
      heading={
        <span className="flex items-center justify-between gap-2">
          {heading}
          {selected.length > 0 && (
            <Button.Root className="-my-1" onClick={() => onChange([])} size="xs" variant="ghost">
              <Trans>Select all</Trans>
            </Button.Root>
          )}
        </span>
      }
    >
      <ScrollArea.Root className="max-h-64">
        <div className="flex flex-col pr-2">
          {items.map((item) => (
            <div
              className={cn(
                "flex h-control-md shrink-0 items-center rounded-sm text-body-md font-medium text-secondary",
                "hover:bg-control-hover",
                "hover:text-default",
              )}
              key={item.value}
            >
              <label className="flex h-full cursor-pointer items-center pl-1.5">
                <Checkbox.Root
                  checked={checked.includes(item.value)}
                  disabled={checked.length === 1 && checked.includes(item.value)}
                  onCheckedChange={() => update(toggle(checked, item.value))}
                />
                <span className="sr-only">{item.label}</span>
              </label>
              <button
                aria-label={t`Show only ${item.label}`}
                className={cn(
                  "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm pr-1.5 pl-2 text-left outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-accent",
                  "focus-visible:ring-inset",
                )}
                onClick={() =>
                  selected.length === 1 && selected[0] === item.value
                    ? onChange([])
                    : update([item.value])
                }
                type="button"
              >
                {item.icon && (
                  <span className={cn("flex shrink-0 text-icon", "[&>svg]:size-4")}>
                    {item.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </button>
            </div>
          ))}
        </div>
      </ScrollArea.Root>
    </Property.Section>
  );
};
