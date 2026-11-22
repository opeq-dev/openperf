import { Drawer as BaseDrawer } from "@base-ui/react/drawer";

import { mergeClassName } from "../../libs/tailwind";

export const DrawerDescription = ({ className, ...props }: BaseDrawer.Description.Props) => (
  <BaseDrawer.Description
    {...props}
    className={mergeClassName("text-body-md text-muted", className)}
  />
);
