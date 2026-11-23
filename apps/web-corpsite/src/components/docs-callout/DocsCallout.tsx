import { cn } from "cn";
import { Callout } from "fumadocs-ui/components/callout";
import type { ComponentProps } from "react";

export const DocsCallout = (props: ComponentProps<typeof Callout>) => (
  <Callout
    {...props}
    className={cn("shadow-none", "border-(--callout-color)/25", "bg-(--callout-color)/6")}
  />
);
