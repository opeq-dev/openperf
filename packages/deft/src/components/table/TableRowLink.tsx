import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "../../libs/tailwind";
import { tableFocusAttribute } from "./constants";
import { handleRowKeyDown } from "./libs";

export interface TableRowLinkProps extends useRender.ComponentProps<"a"> {}

export const TableRowLink = ({ className, render, ...props }: TableRowLinkProps) => {
  const defaultProps = {
    className: cn("min-w-0 truncate outline-none", "after:absolute", "after:inset-0", className),
    "data-slot": "table-row-link",
    [tableFocusAttribute]: "",
    onKeyDown: handleRowKeyDown,
  };

  return useRender({ defaultTagName: "a", props: mergeProps<"a">(defaultProps, props), render });
};
