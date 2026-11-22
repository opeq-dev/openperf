import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn, mergeClassName } from "../../libs/tailwind";

export const TabsList = ({ children, className, ...props }: BaseTabs.List.Props) => (
  <BaseTabs.List
    {...props}
    className={mergeClassName(
      cn(
        "relative isolate flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-md bg-control p-0.5",
        "dark:bg-default",
      ),
      className,
    )}
    data-slot="tabs-list"
  >
    {children}
    <BaseTabs.Indicator
      className={cn(
        "absolute -z-1 rounded-sm bg-default shadow-raised duration-200 ease-out-smooth",
        "transition-[left,top,width,height]",
        "top-(--active-tab-top)",
        "left-(--active-tab-left)",
        "h-(--active-tab-height)",
        "w-(--active-tab-width)",
        "dark:bg-selected",
      )}
      data-slot="tabs-indicator"
    />
  </BaseTabs.List>
);
