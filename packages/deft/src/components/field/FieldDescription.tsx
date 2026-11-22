import { Field as BaseField } from "@base-ui/react/field";

import { cn } from "../../libs/tailwind";

export const FieldDescription = ({ className, ...props }: BaseField.Description.Props) => (
  <BaseField.Description
    {...props}
    className={cn("text-body-md text-muted", className)}
    data-slot="field-description"
  />
);
