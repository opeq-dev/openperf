import { Menu as BaseMenu } from "@base-ui/react/menu";

import { MenuCheckboxItem } from "./MenuCheckboxItem";
import { MenuContent } from "./MenuContent";
import { MenuFooter } from "./MenuFooter";
import { MenuGroupLabel } from "./MenuGroupLabel";
import { MenuItem } from "./MenuItem";
import { MenuRadioItem } from "./MenuRadioItem";
import { MenuSeparator } from "./MenuSeparator";
import { MenuSubmenuTrigger } from "./MenuSubmenuTrigger";

export const Menu = {
  ...BaseMenu,
  CheckboxItem: MenuCheckboxItem,
  Content: MenuContent,
  Footer: MenuFooter,
  GroupLabel: MenuGroupLabel,
  Item: MenuItem,
  RadioItem: MenuRadioItem,
  Separator: MenuSeparator,
  SubmenuTrigger: MenuSubmenuTrigger,
} as const;

export type MenuHandle<Payload = unknown> = BaseMenu.Handle<Payload>;
