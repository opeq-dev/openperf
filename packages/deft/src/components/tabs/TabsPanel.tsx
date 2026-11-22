import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn, mergeClassName } from "../../libs/tailwind";

export const TabsPanel = ({ className, ...props }: BaseTabs.Panel.Props) => (
  <BaseTabs.Panel
    {...props}
    className={mergeClassName(
      cn(
        "min-w-0 rounded-md outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-accent",
        "focus-visible:ring-offset-1",
        "focus-visible:ring-offset-ground",
      ),
      className,
    )}
    data-slot="tabs-panel"
  />
);
