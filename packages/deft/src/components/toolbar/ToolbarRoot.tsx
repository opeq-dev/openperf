import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";

import { mergeClassName } from "../../libs/tailwind";

export const ToolbarRoot = ({ className, ...props }: BaseToolbar.Root.Props) => (
  <BaseToolbar.Root
    {...props}
    className={mergeClassName("-ml-2 flex flex-wrap items-center gap-0.5", className)}
    data-slot="toolbar"
  />
);
