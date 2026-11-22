import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";

import { mergeClassName } from "../../libs/tailwind";

export const ToolbarSeparator = ({ className, ...props }: BaseToolbar.Separator.Props) => (
  <BaseToolbar.Separator
    {...props}
    className={mergeClassName("mx-1 h-4 w-px bg-control-pressed", className)}
  />
);
