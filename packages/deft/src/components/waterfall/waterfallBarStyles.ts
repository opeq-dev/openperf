import { tv } from "../../libs/tailwind";

export const waterfallBarStyles = tv({
  base: ["absolute top-1/2 h-2 min-w-0.5 -translate-y-1/2", "rounded-[3px]"],
  variants: {
    tone: {
      root: "bg-chart-line-muted",
      child: "bg-chart-bar",
      path: "bg-chart-line-muted",
      failing: "bg-chart-danger",
    },
    dimmed: {
      true: "bg-selected",
    },
  },
  defaultVariants: {
    tone: "child",
  },
});
