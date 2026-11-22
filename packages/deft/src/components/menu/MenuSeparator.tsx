import { Menu as BaseMenu } from "@base-ui/react/menu";

import { overlaySeparatorClassName } from "../../libs/overlay";
import { mergeClassName } from "../../libs/tailwind";

export const MenuSeparator = ({ className, ...props }: BaseMenu.Separator.Props) => (
  <BaseMenu.Separator {...props} className={mergeClassName(overlaySeparatorClassName, className)} />
);
