import { IconChevronDown } from "@tabler/icons-react";
import { type ReactNode, useId } from "react";

import { useControllableState } from "../../hooks";
import { cn } from "../../libs/tailwind";

export interface TableGroupProps {
  children: ReactNode;
  count?: ReactNode;
  defaultOpen?: boolean;
  leading?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: ReactNode;
}

export const TableGroup = ({
  children,
  count,
  defaultOpen = true,
  leading,
  onOpenChange,
  open: openProp,
  title,
}: TableGroupProps) => {
  const bodyId = useId();
  const [open, setOpen] = useControllableState({
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    value: openProp,
  });

  return (
    <>
      <tbody className="block" data-slot="table-group">
        <tr className="block">
          <th className="block font-normal" colSpan={999} scope="rowgroup">
            <button
              aria-controls={bodyId}
              aria-expanded={open}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 pt-4 pb-1.5 text-left text-body-md font-medium text-muted outline-none",
                "focus-visible:rounded-xs",
                "focus-visible:ring-2",
                "focus-visible:ring-accent",
              )}
              onClick={() => {
                setOpen(!open);
              }}
              type="button"
            >
              <IconChevronDown
                className={cn(
                  "size-4 shrink-0 text-subtle transition-transform duration-150",
                  !open && "-rotate-90",
                )}
              />
              {leading}
              <span className="truncate text-secondary">{title}</span>
              {count !== undefined && (
                <span className="ml-auto font-normal text-muted tabular-nums">{count}</span>
              )}
            </button>
          </th>
        </tr>
      </tbody>
      <tbody className={cn("flex flex-col gap-px", !open && "hidden")} hidden={!open} id={bodyId}>
        {children}
      </tbody>
    </>
  );
};
