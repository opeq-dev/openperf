import type { ReactNode } from "react";

import { ListControl } from "./ListControl";
import { ListDescription } from "./ListDescription";
import { ListHeader } from "./ListHeader";
import { ListItem, type ListItemProps } from "./ListItem";
import { ListLabel } from "./ListLabel";

export interface ListFieldProps extends Omit<ListItemProps, "children"> {
  children: ReactNode;
  description?: ReactNode;
  htmlFor?: string;
  label: ReactNode;
}

export const ListField = ({ children, description, htmlFor, label, ...props }: ListFieldProps) => (
  <ListItem {...props}>
    <ListHeader>
      <ListLabel htmlFor={htmlFor}>{label}</ListLabel>
      {description && <ListDescription>{description}</ListDescription>}
    </ListHeader>
    <ListControl>{children}</ListControl>
  </ListItem>
);
