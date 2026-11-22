import { Select as BaseSelect } from "@base-ui/react/select";

import { SelectContent } from "./SelectContent";
import { SelectGroupLabel } from "./SelectGroupLabel";
import { SelectItem } from "./SelectItem";
import { SelectSeparator } from "./SelectSeparator";
import { SelectTrigger } from "./SelectTrigger";

export const Select = {
  ...BaseSelect,
  Content: SelectContent,
  GroupLabel: SelectGroupLabel,
  Item: SelectItem,
  Separator: SelectSeparator,
  Trigger: SelectTrigger,
} as const;
