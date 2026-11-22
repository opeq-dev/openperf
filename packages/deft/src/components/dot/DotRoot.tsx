import type { HTMLAttributes } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn, tv } from "../../libs/tailwind";

export interface DotProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof dotStyles> {}

const dotStyles = tv({
  slots: {
    root: "inline-flex shrink-0 items-center gap-1.5 font-medium",
    dot: "size-1.5 shrink-0 rounded-full",
  },
  variants: {
    size: {
      sm: { root: "text-body-sm" },
      md: { root: "text-body-md" },
    },
    tone: {
      fatal: { root: "text-danger-emphasis", dot: "bg-chart-critical" },
      error: { root: "text-danger", dot: "bg-danger" },
      warning: { root: "text-warning", dot: "bg-chart-warning" },
      info: { root: "text-secondary", dot: "bg-chart-line-muted" },
      success: { root: "text-secondary", dot: "bg-success" },
      debug: { root: "text-muted", dot: "bg-chart-bar" },
      accent: { root: "text-accent", dot: "bg-accent" },
    },
  },
  defaultVariants: {
    size: "md",
    tone: "info",
  },
});

export const Dot = ({ children, className, size, tone, ...props }: DotProps) => {
  const { root, dot } = dotStyles({ size, tone });

  return (
    <span
      {...props}
      className={cn(root(), className)}
      data-slot="dot"
      role={children === undefined && props["aria-label"] ? "img" : undefined}
    >
      <span aria-hidden={true} className={dot()} />
      {children}
    </span>
  );
};
