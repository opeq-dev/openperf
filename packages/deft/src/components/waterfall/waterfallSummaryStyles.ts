import { tv } from "../../libs/tailwind";

export const waterfallSummaryStyles = tv({
  base: ["h-full", "first:rounded-l-full", "last:rounded-r-full"],
  variants: {
    tone: {
      neutral: "bg-chart-trend",
      red: "bg-current text-hue-red",
      orange: "bg-current text-hue-orange",
      amber: "bg-current text-hue-amber",
      green: "bg-current text-hue-green",
      teal: "bg-current text-hue-teal",
      blue: "bg-current text-hue-blue",
      violet: "bg-current text-hue-violet",
      pink: "bg-current text-hue-pink",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});
