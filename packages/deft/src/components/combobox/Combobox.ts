import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { MenuFooter } from "../menu";
import { ComboboxContent } from "./ComboboxContent";
import { ComboboxEmpty } from "./ComboboxEmpty";
import { ComboboxGroupLabel } from "./ComboboxGroupLabel";
import { ComboboxItem } from "./ComboboxItem";
import { ComboboxList } from "./ComboboxList";
import { ComboboxSearch } from "./ComboboxSearch";
import { ComboboxTrigger } from "./ComboboxTrigger";

export const Combobox = {
  ...BaseCombobox,
  Content: ComboboxContent,
  Empty: ComboboxEmpty,
  Footer: MenuFooter,
  GroupLabel: ComboboxGroupLabel,
  Item: ComboboxItem,
  List: ComboboxList,
  Search: ComboboxSearch,
  Trigger: ComboboxTrigger,
} as const;
