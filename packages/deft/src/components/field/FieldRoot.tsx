import { Field as BaseField } from "@base-ui/react/field";

import { cn } from "../../libs/tailwind";

export const FieldRoot = ({ className, ...props }: BaseField.Root.Props) => (
  <BaseField.Root {...props} className={cn("flex flex-col gap-1.5", className)} data-slot="field" />
);
