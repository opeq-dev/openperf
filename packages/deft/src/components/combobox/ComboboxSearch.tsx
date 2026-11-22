import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useLingui } from "@lingui/react/macro";
import { IconSearch } from "@tabler/icons-react";

import { cn } from "../../libs/tailwind";
import { Input } from "../input";

export const ComboboxSearch = ({
  className,
  placeholder,
  render,
  ...props
}: BaseCombobox.Input.Props) => {
  const { t } = useLingui();

  return (
    <Input.Root
      className={cn("mb-1 shrink-0", className)}
      icon={IconSearch}
      render={
        <BaseCombobox.Input {...props} placeholder={placeholder ?? t`Search`} render={render} />
      }
    />
  );
};
