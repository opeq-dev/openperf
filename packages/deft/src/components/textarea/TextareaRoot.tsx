import { Field as BaseField } from "@base-ui/react/field";
import type { Ref, TextareaHTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children"
> {
  font?: "mono" | "sans";
  ref?: Ref<HTMLTextAreaElement>;
  variant?: "default" | "field";
}

export const Textarea = ({
  className,
  defaultValue,
  disabled,
  font = "sans",
  id,
  name,
  ref,
  value,
  variant = "default",
  ...rest
}: TextareaProps) => (
  <BaseField.Control
    className={cn(
      "flex min-h-20 w-full resize-y appearance-none rounded-md border-0 px-2.5 py-1.5 text-body-md text-default transition-colors duration-150 outline-none",
      "placeholder:text-placeholder",
      "focus:bg-default",
      "focus:ring-1",
      "focus:ring-accent",
      "data-invalid:ring-1",
      "data-invalid:ring-danger",
      "disabled:pointer-events-none",
      "disabled:opacity-50",
      variant === "default" && "bg-control",
      variant === "field" && "bg-field ring-1 ring-field",
      font === "mono" && "font-mono text-code",
      className,
    )}
    data-slot="textarea"
    defaultValue={defaultValue}
    disabled={disabled}
    id={id}
    name={name}
    ref={ref}
    render={<textarea {...rest} />}
    value={value}
  />
);
