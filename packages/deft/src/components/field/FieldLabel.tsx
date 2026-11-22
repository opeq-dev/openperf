import { Field as BaseField } from "@base-ui/react/field";

import { cn } from "../../libs/tailwind";

export const FieldLabel = ({ className, ...props }: BaseField.Label.Props) => (
  <BaseField.Label
    {...props}
    className={cn(
      "flex items-center gap-2 text-body-md font-medium text-default select-none",
      "data-disabled:opacity-50",
      className,
    )}
    data-slot="field-label"
  />
);
