import { Input as BaseInput } from "@base-ui/react/input";
import type { Icon } from "@tabler/icons-react";
import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { inputStyles } from "./inputStyles";

export interface InputProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, "children" | "prefix" | "size">,
    Pick<BaseInput.Props, "render">,
    VariantProps<typeof inputStyles> {
  extra?: ReactNode;
  icon?: Icon;
  prefix?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export const Input = ({
  className,
  extra,
  font,
  icon: Icon,
  prefix,
  ref,
  variant,
  ...rest
}: InputProps) => {
  const id = useId();
  const { wrapper, control, icon, prefix: prefixSlot } = inputStyles({ font, variant });

  return (
    <label className={cn(wrapper(), className)} data-slot="input" htmlFor={rest.id ?? id}>
      {Icon && <Icon aria-hidden={true} className={icon()} />}
      {prefix && <span className={prefixSlot()}>{prefix}</span>}
      <BaseInput {...rest} className={control()} id={rest.id ?? id} ref={ref} />
      {extra}
    </label>
  );
};
