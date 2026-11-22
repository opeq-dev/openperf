import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type VariantProps } from "tailwind-variants";

import { cn, tv } from "../../libs/tailwind";

export interface BadgeProps
  extends useRender.ComponentProps<"span">, VariantProps<typeof badgeStyles> {}

const badgeStyles = tv({
  base: "inline-flex h-4.5 shrink-0 items-center gap-1 rounded-xs px-1.5 text-body-md font-semibold whitespace-nowrap",
  variants: {
    tone: {
      neutral: "bg-control text-secondary",
      accent: "bg-accent-muted text-accent",
      warning: "bg-warning-muted text-warning",
      danger: "bg-danger-muted text-danger-emphasis",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

export const Badge = ({ className, render, tone, ...props }: BadgeProps) => {
  const defaultProps = { className: cn(badgeStyles({ tone }), className), "data-slot": "badge" };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
};
