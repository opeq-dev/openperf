import { useLingui } from "@lingui/react/macro";
import { IconChevronRight } from "@tabler/icons-react";
import { type ReactNode, useId } from "react";

import { useControllableState } from "../../hooks";
import { cn } from "../../libs/tailwind";
import { tableAreaClassNames, tableFocusAttribute } from "./constants";
import { handleRowKeyDown } from "./libs";
import { tableRowStyles } from "./tableRowStyles";

export interface TableExpandableRowProps {
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  panel: ReactNode;
  selected?: boolean;
}

export const TableExpandableRow = ({
  children,
  className,
  defaultOpen = false,
  onOpenChange,
  open: openProp,
  panel,
  selected,
}: TableExpandableRowProps) => {
  const { t } = useLingui();
  const panelId = useId();
  const [open, setOpen] = useControllableState({
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    value: openProp,
  });

  return (
    <>
      <tr
        className={cn(
          tableRowStyles({ interactive: true }),
          "pl-2",
          open && "rounded-b-none bg-control-hover",
          className,
        )}
        data-selected={selected ? "" : undefined}
        data-slot="table-row"
      >
        <td className={cn("flex items-center", tableAreaClassNames.lead)} data-table-area="lead">
          <button
            {...{ [tableFocusAttribute]: "" }}
            aria-controls={panelId}
            aria-expanded={open}
            aria-label={open ? t`Collapse row` : t`Expand row`}
            className={cn(
              "flex cursor-pointer text-subtle outline-none",
              "after:absolute",
              "after:inset-0",
            )}
            onClick={() => {
              setOpen(!open);
            }}
            onKeyDown={handleRowKeyDown}
            type="button"
          >
            <IconChevronRight
              className={cn("size-4 transition-transform duration-150", open && "rotate-90")}
            />
          </button>
        </td>
        {children}
      </tr>
      {open && (
        <tr className="-mx-3 -mt-px mb-2 block" data-slot="table-row-panel" id={panelId}>
          <td className="flex flex-col gap-3 rounded-b-md bg-control-hover pt-0.5 pr-3 pb-3 pl-9">
            {panel}
          </td>
        </tr>
      )}
    </>
  );
};
