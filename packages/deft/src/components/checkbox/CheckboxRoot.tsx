import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import { type VariantProps } from "tailwind-variants";

import { mergeClassName, tv } from "../../libs/tailwind";

export interface CheckboxProps
  extends BaseCheckbox.Root.Props, VariantProps<typeof checkboxStyles> {}

const checkboxStyles = tv({
  base: [
    "inline-flex shrink-0 cursor-pointer items-center justify-center bg-default text-on-accent ring-1 ring-control transition-colors duration-150 outline-none ring-inset",
    "rounded-[4px]",
    "hover:bg-control-hover",
    "data-checked:bg-accent",
    "data-checked:ring-0",
    "data-indeterminate:bg-accent",
    "data-indeterminate:ring-0",
    "focus-visible:ring-2",
    "focus-visible:ring-accent",
    "focus-visible:ring-offset-1",
    "focus-visible:ring-offset-ground",
    "data-disabled:pointer-events-none",
    "data-disabled:opacity-50",
    "[&_.tabler-icon]:stroke-[2.5]",
  ],
  variants: {
    size: {
      sm: ["size-3.5", "[&_.tabler-icon]:size-2.5"],
      md: ["size-4", "[&_.tabler-icon]:size-3"],
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const Checkbox = ({ className, size, ...props }: CheckboxProps) => (
  <BaseCheckbox.Root
    {...props}
    className={mergeClassName(checkboxStyles({ size }), className)}
    data-slot="checkbox"
  >
    <BaseCheckbox.Indicator
      className="flex"
      render={(indicatorProps, state) => (
        <span {...indicatorProps}>{state.indeterminate ? <IconMinus /> : <IconCheck />}</span>
      )}
    />
  </BaseCheckbox.Root>
);
