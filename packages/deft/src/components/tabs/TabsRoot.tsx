import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { mergeClassName } from "../../libs/tailwind";

export const TabsRoot = ({ className, ...props }: BaseTabs.Root.Props) => (
  <BaseTabs.Root
    {...props}
    className={mergeClassName("flex min-w-0 flex-col gap-3", className)}
    data-slot="tabs"
  />
);
