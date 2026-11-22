import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn, mergeClassName } from "../../libs/tailwind";

export const TabsTab = ({ className, ...props }: BaseTabs.Tab.Props) => (
  <BaseTabs.Tab
    {...props}
    className={mergeClassName(
      cn(
        "inline-flex h-control-xs shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-body-md font-medium whitespace-nowrap text-secondary transition-colors duration-150 outline-none select-none",
        "hover:text-default",
        "data-active:text-default",
        "focus-visible:ring-2",
        "focus-visible:ring-accent",
        "data-disabled:pointer-events-none",
        "data-disabled:opacity-50",
        "[&_.tabler-icon]:size-3.5",
        "[&_.tabler-icon]:text-icon",
      ),
      className,
    )}
    data-slot="tabs-tab"
  />
);
