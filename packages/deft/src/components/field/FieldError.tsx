import { Field as BaseField } from "@base-ui/react/field";

import { cn } from "../../libs/tailwind";

export const FieldError = ({ className, ...props }: BaseField.Error.Props) => (
  <BaseField.Error
    {...props}
    className={cn("text-body-md font-medium text-danger", className)}
    data-slot="field-error"
  />
);
