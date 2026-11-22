import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";

import { ToolbarButton } from "./ToolbarButton";
import { ToolbarRoot } from "./ToolbarRoot";
import { ToolbarSeparator } from "./ToolbarSeparator";

export const Toolbar = {
  ...BaseToolbar,
  Button: ToolbarButton,
  Root: ToolbarRoot,
  Separator: ToolbarSeparator,
} as const;
