import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn, mergeClassName } from "../../libs/tailwind";

export const MetricList = ({ className, ...props }: BaseTabs.List.Props) => (
  <BaseTabs.List
    {...props}
    className={mergeClassName(cn("grid gap-3"), className)}
    data-slot="metric-list"
  />
);
