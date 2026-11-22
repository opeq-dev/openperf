import { Drawer as BaseDrawer } from "@base-ui/react/drawer";

import { mergeClassName } from "../../libs/tailwind";

export const DrawerTitle = ({ className, ...props }: BaseDrawer.Title.Props) => (
  <BaseDrawer.Title
    {...props}
    className={mergeClassName("text-heading-md text-default", className)}
  />
);
