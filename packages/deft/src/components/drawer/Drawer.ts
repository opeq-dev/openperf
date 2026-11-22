import { Drawer as BaseDrawer } from "@base-ui/react/drawer";

import { DialogBody, DialogFooter, DialogHeader } from "../dialog";
import { DrawerContent } from "./DrawerContent";
import { DrawerDescription } from "./DrawerDescription";
import { DrawerTitle } from "./DrawerTitle";

export const Drawer = {
  ...BaseDrawer,
  Body: DialogBody,
  Content: DrawerContent,
  Description: DrawerDescription,
  Footer: DialogFooter,
  Header: DialogHeader,
  Title: DrawerTitle,
} as const;
