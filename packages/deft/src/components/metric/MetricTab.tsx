import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn } from "../../libs/tailwind";
import { MetricCard, type MetricCardProps } from "./MetricCard";

export interface MetricTabProps extends MetricCardProps {
  name: BaseTabs.Tab.Value;
}

export const MetricTab = ({ className, name, ...props }: MetricTabProps) => (
  <BaseTabs.Tab
    nativeButton={false}
    render={
      <MetricCard
        {...props}
        className={cn(
          "cursor-pointer text-left duration-150 outline-none",
          "transition-[border-color,box-shadow]",
          "hover:border-field",
          "data-active:border-accent",
          "data-active:ring-1",
          "data-active:ring-accent",
          "focus-visible:ring-2",
          "focus-visible:ring-accent",
          className,
        )}
      />
    }
    value={name}
  />
);
