import { Menu as BaseMenu } from "@base-ui/react/menu";

import { overlayGroupLabelClassName } from "../../libs/overlay";
import { mergeClassName } from "../../libs/tailwind";

export const MenuGroupLabel = ({ className, ...props }: BaseMenu.GroupLabel.Props) => (
  <BaseMenu.GroupLabel
    {...props}
    className={mergeClassName(overlayGroupLabelClassName, className)}
  />
);
